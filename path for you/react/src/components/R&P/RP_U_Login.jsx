import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../../css/R&P/RP_U_Login.css';

function RP_U_Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/rp/login', { email, password });
      
      localStorage.setItem('rp_token', response.data.token);
      localStorage.setItem('rp_userEmail', email);
      
      alert('Login successful!');
      navigate('/moduleii/research-publication-guidance'); // Navigate to module 2 dashboard/landing
    } catch (err) {
      alert('Login failed: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="rp-login-container">
      <div className="rp-login-card">
        <div className="rp-login-header">
          <div className="rp-login-icon">dY"'</div>
          <h2>Sign in to your account</h2>
          <p>
            Don't have an account? <a href="/moduleii/rp_u_registrationform">Register here</a>
          </p>
        </div>
        <form className="rp-login-form" onSubmit={handleSubmit}>
          <div className="rp-form-group">
            <label htmlFor="email">
              <i className="fa fa-envelope"></i>
              Email
            </label>
            <input 
              type="email" 
              id="email" 
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="rp-form-group">
            <label htmlFor="password">
              <i className="fa fa-lock"></i>
              Password
            </label>
            <input 
              type="password" 
              id="password" 
              placeholder="Enter your password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="rp-form-options">
            <label>
              <input type="checkbox" /> Remember me
            </label>
            <a href="/forgot-password">Forgot password?</a>
          </div>
          <button type="submit" className="rp-btn rp-btn-primary">
            <i className="fa fa-sign-in-alt"></i> Sign in
          </button>
        </form>
      </div>
    </div>
  );
}

export default RP_U_Login;
