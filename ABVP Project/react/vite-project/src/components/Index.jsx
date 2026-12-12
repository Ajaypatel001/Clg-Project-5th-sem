import React from "react";

import { Link } from "react-router-dom";

const Index = () => {
  return (
    <>
      <div>
        <h2><Link to="/index">Home</Link></h2>
        <div>
          <h3><Link to="/category">Manage Category</Link></h3>
          <h3><Link to="/movie">Manage Movies</Link></h3>
           <h3><Link to="/manage">Manage Review</Link></h3>
        </div>
      </div>
    </>
  );
};

export default Index;
