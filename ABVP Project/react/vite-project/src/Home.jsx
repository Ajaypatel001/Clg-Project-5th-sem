import React from "react";

const Home = () => {
  return (
    <div style={{ textAlign: "center",  }}>
      <h1>Welcome to the Home Page!</h1>
      <div style={{  backgroundColor: "#f0f0f0",  display: "inline-block", }}>
        <h2>Group Name: ABVP</h2>
        <ul>
          <b><li>Member 1: Ratnesh Ahirwar</li><br /><br />
          <li>Member 2: Amit Singh Lodhi</li></b>
        </ul>
      </div>
    </div>
  );
};

export default Home;