import React from 'react';
import { useNavigate } from 'react-router-dom';
import PnRNavbar from './PnRNavbar';
import { FaCheckCircle } from 'react-icons/fa';

const PnRSuccess = () => {
    const navigate = useNavigate();

    return (
        <div>
            <PnRNavbar />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', padding: '20px', textAlign: 'center' }}>
                <FaCheckCircle style={{ color: '#10b981', fontSize: '80px', marginBottom: '20px' }} />
                <h1 style={{ color: '#0f172a', marginBottom: '15px' }}>Application Submitted Successfully!</h1>
                <p style={{ color: '#475569', fontSize: '18px', maxWidth: '600px', marginBottom: '30px' }}>
                    Thank you for applying. Your application has been received and is now being reviewed by our team. You can track its status in your Dashboard.
                </p>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <button 
                        onClick={() => navigate('/modulei/p&rdashboard')}
                        style={{ padding: '12px 24px', background: '#004aad', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        Go to Dashboard
                    </button>
                    <button 
                        onClick={() => navigate('/modulei/p&rjobs')}
                        style={{ padding: '12px 24px', background: 'transparent', color: '#004aad', border: '2px solid #004aad', borderRadius: '6px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        Browse More Jobs
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PnRSuccess;

