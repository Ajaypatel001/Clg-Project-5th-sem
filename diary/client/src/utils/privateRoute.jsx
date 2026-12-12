import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { user } = useContext(AuthContext);

  // If the user is not logged in, redirect to the login page
  if (!user || !user.token) {
    return <Navigate to="/login" replace />;
  }

  // If the user is authenticated, render the child component
  return children;
};

export default PrivateRoute;
