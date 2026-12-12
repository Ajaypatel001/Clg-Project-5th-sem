import React from "react";
import { Link } from "react-router-dom";
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";
import "../../css/p&r/PnRFooter.css";

function PnRFooter() {
  return (
    <footer className="footer1">
      <div className="footer-container1">
        {/* About Section */}
        <div className="footer-section about">
          <h3>About Us</h3>
          <p>
            Path For You is dedicated to providing career opportunities and
            professional training programs to help you excel in your journey.
          </p>
          {/* Social Icons */}
          <div style={{ marginTop: '15px', display: 'flex', gap: '15px', fontSize: '20px' }}>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}><FaFacebook /></a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}><FaTwitter /></a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}><FaInstagram /></a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}><FaLinkedin /></a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-section links">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/careers">Careers</Link></li>
          </ul>
        </div>

        {/* Contact Section */}
        <div className="footer-section contact">
          <h3>Contact Us</h3>
          <p>Email: <a href="mailto:ajaypatel839544@gmail.com">ajaypatel839544@gmail.com</a></p>
          <p>Phone: 8305447319</p>
        </div>

        {/* Newsletter Section */}
        <div className="footer-section newsletter">
          <h3>Subscribe to our Newsletter</h3>
          <form>
            <input type="email" placeholder="Enter your email" />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Path For You. All rights reserved.</p>
        <div>
          <a href="http://localhost:5175/privacy">Privacy Policy</a> |{" "}
          <a href="http://localhost:5175/terms">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
}

export default PnRFooter;
