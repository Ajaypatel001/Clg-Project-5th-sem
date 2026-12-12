import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { loginUser } from "../services/api";
import "../css/Login.css"; // CSS file for styling

const Login = () => {
    const [formData, setFormData] = useState({ email: "", password: "" });
    const navigate = useNavigate(); // Initialize navigate

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await loginUser(formData);
            localStorage.setItem("token", response.data.token);
            alert("Login Successful!");
            navigate("/add-item"); // Redirect to Add Item page
        } catch (error) {
            alert("Error: " + (error.response?.data?.error || "Login failed"));
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <h2>Login</h2>
                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        onChange={handleChange}
                        required
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        onChange={handleChange}
                        required
                    />
                    <button type="submit">Login</button>
                </form>

                {/* Register Message and Button */}
                <p className="register-message">If you haven't registered yet, please sign up:</p>
                <button className="register-button" onClick={() => navigate("/register")}>
                    Register Now
                </button>
            </div>
        </div>
    );
};

export default Login;
