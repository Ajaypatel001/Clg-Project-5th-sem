import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../css/p&r/PnRNavbar.css";

function PnRNavbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/modulei/p&rjobs?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    navigate('/');
  };

  return (
    <nav className="navbar1">
      <div className="logo">Path For You</div>
      <div className="menu">
        <Link to="/">Home  |</Link>
        <Link to="/modulei/p&rhome">Jobs |</Link> 
        <Link to="/modulei/p&rjobs">Jobs List  |</Link>
        <Link to="/modulei/p&rtraining">Trainings  |</Link>
        <Link to="/modulei/p&rdashboard">Dashboard  |</Link>
        <Link to="/modulei/p&rnotification">Notifications</Link>
        <button 
          onClick={handleLogout} 
          style={{ 
            background: '#dc2626', 
            border: 'none', 
            color: 'white', 
            cursor: 'pointer', 
            padding: '5px 12px', 
            borderRadius: '4px',
            fontWeight: 'bold',
            marginLeft: '10px'
          }}
        >
          Logout
        </button>
      </div>
      <form className="search" style={{ display: 'flex', alignItems: 'center' }} onSubmit={handleSearch}>
        <input 
          type="text" 
          placeholder="Search jobs..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>
    </nav>
  );
}

export default PnRNavbar;
