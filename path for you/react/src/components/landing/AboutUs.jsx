import React from 'react';
import LandingpageHeader from './LandingpageHeader';
import LandingpageNavbar from './LandingpageNavbar';
import LandingpageFooter from './LandingpageFooter';

const AboutUs = () => {
  return (
    <>
      <LandingpageHeader />
      <LandingpageNavbar />
      <div style={{ padding: '40px 20px', maxWidth: '800px', margin: '0 auto', minHeight: '60vh' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#004aad' }}>About Us</h1>
        <p style={{ fontSize: '18px', lineHeight: '1.6', color: '#333' }}>
          Welcome to <strong>Path For You</strong>! We are dedicated to bridging the gap between talent and opportunity. 
          Our platform is designed to provide comprehensive career opportunities and professional training programs to help you excel in your journey.
        </p>
        <p style={{ fontSize: '18px', lineHeight: '1.6', color: '#333', marginTop: '20px' }}>
          Whether you are a job seeker looking for the perfect role, or a researcher aiming to publish your thesis and presentations, 
          we offer the right tools and guidance to support your growth. Our mission is to empower individuals to achieve their professional goals through curated resources and expert support.
        </p>
      </div>
      <LandingpageFooter />
    </>
  );
};

export default AboutUs;

