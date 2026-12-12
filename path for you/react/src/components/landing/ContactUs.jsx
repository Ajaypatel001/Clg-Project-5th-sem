import React from 'react';
import LandingpageHeader from './LandingpageHeader';
import LandingpageNavbar from './LandingpageNavbar';
import LandingpageFooter from './LandingpageFooter';
import { FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

const ContactUs = () => {
  return (
    <>
      <LandingpageHeader />
      <LandingpageNavbar />
      <div style={{ padding: '40px 20px', maxWidth: '800px', margin: '0 auto', minHeight: '60vh' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#004aad' }}>Contact Us</h1>
        <p style={{ textAlign: 'center', fontSize: '18px', color: '#555', marginBottom: '40px' }}>
          Have any questions? We'd love to hear from you.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', background: '#f8fafc', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '18px' }}>
            <FaPhone style={{ color: '#004aad', fontSize: '24px' }} />
            <div>
              <strong>Phone:</strong> <br/>
              +91 83054 47319
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '18px' }}>
            <FaEnvelope style={{ color: '#004aad', fontSize: '24px' }} />
            <div>
              <strong>Email:</strong> <br/>
              <a href="mailto:ajaypatel839544@gmail.com" style={{ color: '#004aad', textDecoration: 'none' }}>ajaypatel839544@gmail.com</a>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '18px' }}>
            <FaMapMarkerAlt style={{ color: '#004aad', fontSize: '24px' }} />
            <div>
              <strong>Address:</strong> <br/>
              Path For You Headquarters, India
            </div>
          </div>
        </div>
      </div>
      <LandingpageFooter />
    </>
  );
};

export default ContactUs;

