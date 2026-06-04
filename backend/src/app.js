import express from 'express';
import morgan from 'morgan';
import userModel from './models/user.model.js';
import jwt from 'jsonwebtoken';
import { v7 as uuid } from "uuid"
import bcrypt from 'bcryptjs';
import sessionModel from './models/session.model.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({ message: 'Hello, World!' });
});

app.get('/api/user', async (req, res) => {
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
        const refreshToken = uuid();

        await sessionModel.create({ userId: user._id, refreshToken });

        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }

})
export default app;