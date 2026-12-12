import React, { useState } from 'react';
import axios from 'axios';
import "./Register.css";
import { useNavigate, Link } from 'react-router-dom';

const Register = ({ setIsRegistered }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
  });

  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    try {
      const response = await axios.post('http://localhost:3000/api/users/adduser', formData);

      if (response.status === 201) {
        // Registration successful
        localStorage.setItem("user", JSON.stringify(formData));
        setIsRegistered(true);
        navigate("/login"); // Redirect to login page after successful registration
      } else {
        // Show error if any message from backend
        setErrorMessage(response.data.error || "Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Error registering user:", error);
      setErrorMessage("Error occurred while registering. Please try again.");
    }
  };

  return (
    <div className="register-form">
      <h2>Register</h2>
      {errorMessage && <div className="error-message">{errorMessage}</div>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
        />
        <button type="submit">Register</button>
      </form>
      <p>Already have an account? <Link to="/login">Login here</Link></p>
    </div>
  );
};

export default Register;
