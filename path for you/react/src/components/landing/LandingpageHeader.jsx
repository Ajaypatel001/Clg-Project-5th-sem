import React from 'react'
import { Link } from 'react-router-dom'
import "../../css/landing/LandingpageHeader.css"

const LandingpageHeader = () => {
  return (
    <>
    <nav className="landingpage-navbar">
      <ul>
        <li>
          <Link to="/" className="landingpage-nav-link">
            Home
          </Link>
        </li>
        <li>
          <Link to="/contact" className="landingpage-nav-link">
            Contact
          </Link>
        </li>
        <li>
          <Link to="/about" className="landingpage-nav-link">
            About Us
          </Link>
        </li>
      </ul>
    </nav>
    </>
  )
}

export default LandingpageHeader