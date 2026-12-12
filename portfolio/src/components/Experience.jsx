import React from 'react';
import './Services.css';

const Experience = () => {
    return (
        <section id="experience" className="services-section">
            <div className="container">
                <h2 className="section-title">Internship Experience</h2>
                <div className="services-grid" style={{ gridTemplateColumns: '1fr' }}>
                    <div className="service-card" style={{ "--accent-color": "#FF9900", textAlign: "left", padding: "2rem" }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap' }}>
                            <h3 className="service-title" style={{ fontSize: '1.5rem', margin: 0 }}>Cloud Computing Intern</h3>
                            <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>January 2026 – April 2026</span>
                        </div>
                        <h4 style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '1.1rem' }}>Orvionar Tech Private Ltd.</h4>
                        
                        <ul style={{ color: 'var(--text-secondary)', lineHeight: '1.6', paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            <li>Hosted and deployed websites on AWS by configuring EC2 instances, security groups, and DNS routing for production-ready environments.</li>
                            <li>Containerized and deployed multi-service applications using Docker Compose, streamlining environment setup and reducing manual deployment steps.</li>
                            <li>Provisioned and managed AWS infrastructure as code using Terraform, and built CI/CD pipelines using Jenkins integrated with GitHub for automated build, test, and deployment workflows.</li>
                            <li>Configured AWS VPC Peering to enable secure, private communication between separate VPCs, and collaborated with the team to troubleshoot deployment and connectivity issues.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Experience;
