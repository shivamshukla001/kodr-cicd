import express from 'express';
import morgan from 'morgan';
import userModel from './models/user.model.js';
import jwt from 'jsonwebtoken';
import { v7 as uuid } from "uuid"
import bcrypt from 'bcryptjs';
import sessionModel from './models/session.model.js';
import cookies from 'cookie-parser';

const app = express();

app.use(morgan('dev'));
app.use(express.json());
app.use(cookies());

app.get('/', (req, res) => {
    res.status(200).json({ message: 'Hello, World!' });
});

app.get('/api/auth/user',
    async (req, res, next) => {
        const accessToken = req.headers.authorization?.split(" ")[ 1 ];

        if (!accessToken) {
            console.error("Access token not found in request headers");
            return res.status(401).json({ message: "Access token not found" });
        }

        try {
            const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
            req.user = decoded;
            next();
        } catch (error) {

            console.error("Access token verification failed:", error);

            return res.status(401).json({ message: "Invalid access token" });
        }
    }
    , async (req, res) => {
        try {
            const users = await userModel.find();
            res.status(200).json(users);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    })

app.post("/api/user", async (req, res) => {

    const { name, email } = req.body;

    try {

        const existingUser = await userModel.findOne({ email });

        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const user = await userModel.create({ name, email });
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }

})


app.post("/api/auth/register", async (req, res) => {

    const { name, email, password } = req.body;

    const isUserExist = await userModel.findOne({ email });

    if (isUserExist) {
        return res.status(400).json({ message: "Email already exists" });
    }

    try {
        const user = await userModel.create({ name, email, password });

        const accessToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "5m" });
        const refreshToken = jwt.sign({ uniqueId: uuid(), userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

        await sessionModel.create({ user: user._id, refreshToken });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(201).json({
            message: "User registered successfully",
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }

})


app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const accessToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "1m" });
        const refreshToken = jwt.sign({ uniqueId: uuid(), userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

        const ifSessionExist = await sessionModel.findOne({ user: user._id });

        if (ifSessionExist) {
            await sessionModel.findByIdAndDelete(ifSessionExist._id);
        }

        await sessionModel.create({ user: user._id, refreshToken });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(200).json({
            message: "User logged in successfully",
            accessToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})


app.post("/api/auth/refresh", async (req, res) => {

    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        console.error("Refresh token not found in cookies");
        return res.status(400).json({ message: "Refresh token not found" });
    }

    console.log("Received refresh token:", refreshToken);

    try {

        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

        const session = await sessionModel.findOne({ user: decoded.userId });

        if (!session) {
            console.error("Session not found for user ID:", decoded.userId);
            return res.status(400).json({ message: "session not found" });
        }

        const isRefreshTokenValid = await bcrypt.compare(refreshToken, session.refreshToken);

        if (!isRefreshTokenValid) {

            console.error("Invalid refresh token for session ID:", session._id);
            await sessionModel.findByIdAndDelete(session._id);

            return res.status(400).json({ message: "Invalid refresh token" });
        }

        const accessToken = jwt.sign({ userId: decoded.userId }, process.env.JWT_SECRET, { expiresIn: "5m" });
        const newRefreshToken = jwt.sign({ uniqueId: uuid(), userId: decoded.userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

        await sessionModel.findByIdAndUpdate(session._id, { refreshToken: newRefreshToken });

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(200).json({
            accessToken,
        });

    } catch (error) {
        console.error("Refresh token verification failed:", error);
        return res.status(500).json({ message: error.message });
    }
})

export default app;