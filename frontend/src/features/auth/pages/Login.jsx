import useAuth from '../hooks/useAuth'
import React,{useState} from 'react'
import {useNavigate} from "react-router";

const Login = () => {

    const navigate = useNavigate();
    
    const { loginUser } = useAuth();

    const [ email, setEmail ] = useState("");
    const [ password, setPassword ] = useState("");

     const handleSubmit = async (e) => {
        e.preventDefault();
        await loginUser(email, password);
        navigate("/");
    }
    
  return (
    <div>
        <h1>Login</h1>
        <form onSubmit={handleSubmit}>
            <div>
                <label htmlFor="email">Email</label>
                <input type="email" id="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit">Login</button>
        </form>
    </div>
  )
}

export default Login