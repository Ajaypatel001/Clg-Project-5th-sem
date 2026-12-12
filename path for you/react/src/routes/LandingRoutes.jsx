import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Landingpage from '../components/landing/Landingpage';
import AboutUs from '../components/landing/AboutUs';
import ContactUs from '../components/landing/ContactUs';

const LandingRoutes = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landingpage />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
      </Routes>
    </>
  );
};

export default LandingRoutes;
