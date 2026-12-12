import React, { useState, useEffect } from 'react';
import { loginUser } from '../../services/p&r/api';
import { Link, useNavigate } from 'react-router-dom'; // ✅ useNavigate import karein

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate(); // ✅ useNavigate ka instance

    // Check if user is already logged in
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            navigate('/modulei/p&rhome');
        }
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await loginUser({ email, password });

            // o. Token & User Info Store in Local Storage
            localStorage.setItem('token', response.token);
            localStorage.setItem('userType', response.user.user_type || response.user.tp_uuser_type);
            localStorage.setItem('userEmail', email);
            localStorage.setItem('userName', response.user.tp_uname || email.split('@')[0]);

            setSuccess("Login successful!");
            setError("");

            // ✅ 2-second delay ke baad redirect karein
            setTimeout(() => {
                navigate('/modulei/p&rhome'); // ✅ Login ke baad redirect karein
            }, 800);

        } catch (err) {
            if (err.response && err.response.status === 400) {
                setError("Your email or password is incorrect, please check and try again.");
            } else {
                setError("An unexpected error occurred. Please try again later.");
            }

            setSuccess("");
            setTimeout(() => setError(""), 3000);
        }
    };

    return (
        <div className="form-container">
            <h2>Login</h2>
            
            {success && <p className="success">{success}</p>}
            {error && <p className="error">{error}</p>}
            
            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button type="submit">Login</button>
            </form>

            <p>
                Don't have an account? <Link to="/modulei/p&rregister">Register</Link>
            </p>
        </div>
    );
};

export default Login;
