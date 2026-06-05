import React, { useState } from 'react'
import useAuth from '../hooks/useAuth'
import {useNavigate} from "react-router";


const Register = () => {

    const { registerUser } = useAuth();
    const navigate = useNavigate();

    const [ email, setEmail ] = useState("");
    const [ password, setPassword ] = useState("");
    const [ name, setName ] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        await registerUser({ name, email, password });
        navigate("/");  
    }

    return (
        <div>
            <h1>Register</h1>
            <form
                onSubmit={handleSubmit}
            >
                <div>
                    <label htmlFor="name">Name</label>
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        type="text" id="name" name="name" />
                </div>
                <div>
                    <label htmlFor="email">Email</label>
                    <input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        type="email" id="email" name="email" />
                </div>
                <div>
                    <label htmlFor="password">Password</label>
                    <input
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        type="password" id="password" name="password" />
                </div>
                <button type="submit">Register</button>
            </form>
        </div>
    )
}

export default Register