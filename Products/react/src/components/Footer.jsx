import "../css/Footer.css"; // CSS file import
import { FaInstagram, FaFacebook, FaTwitter, FaLinkedin } from "react-icons/fa"; // Import icons from react-icons library

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        {/* Left Side: Contact Info */}
        <div className="contact-info">
          <p>Email: ap1892503@gmail.com</p>
          <p>Phone: +1 234 567 890</p>
          <p>Address: 123 Main Damoh, Damoh, Indai</p>
        </div>

        {/* Center: Copyright */}
        <div className="footer-center">
          <p>&copy; 2025 My App. All rights reserved.</p>
        </div>

        {/* Right Side: Social Links */}
        <div className="social-links">
          <a
            href="https://www.instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <div className="social-item">
              <FaInstagram className="social-icon" />
              <span>Instagram</span>
            </div>
          </a>
          <a
            href="https://www.facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
          >
            <div className="social-item">
              <FaFacebook className="social-icon" />
              <span>Facebook</span>
            </div>
          </a>
          <a
            href="https://www.twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter"
          >
            <div className="social-item">
              <FaTwitter className="social-icon" />
              <span>Twitter</span>
            </div>
          </a>
          <a
            href="https://www.linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <div className="social-item">
              <FaLinkedin className="social-icon" />
              <span>LinkedIn</span>
            </div>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
