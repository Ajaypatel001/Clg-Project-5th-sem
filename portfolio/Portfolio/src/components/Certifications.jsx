import React from 'react';
import './Education.css';

const Certifications = () => {
    const [expandedIndex, setExpandedIndex] = React.useState(null);

    const toggleAccordion = (index) => {
        setExpandedIndex(expandedIndex === index ? null : index);
    };

    const certList = [
        {
            institution: "SevenMentor Institute, Pune",
            degree: "AWS Cloud Certification",
            year: "November 2025",
            location: "Credential available upon request",
            icon: "fab fa-aws"
        },
        {
            institution: "SevenMentor Institute, Pune",
            degree: "DevOps Certification",
            year: "March 2026",
            location: "Credential available upon request",
            icon: "fas fa-cogs"
        },
        {
            institution: "SevenMentor Institute, Pune",
            degree: "Linux Administration Certification",
            year: "December 2025",
            location: "Credential available upon request",
            icon: "fab fa-linux"
        },
        {
            institution: "SevenMentor Institute, Pune",
            degree: "CCNA Certification",
            year: "May 2025",
            location: "Credential available upon request",
            icon: "fas fa-network-wired"
        }
    ];

    return (
        <section id="certifications" className="education-section">
            <div className="container">
                <h2 className="section-title">Certifications</h2>
                <div className="education-list">
                    {certList.map((cert, index) => (
                        <div
                            key={index}
                            className={`education-item ${expandedIndex === index ? 'active' : ''}`}
                            onClick={() => toggleAccordion(index)}
                        >
                            <div className="edu-header">
                                <div className="edu-icon-compact">
                                    <i className={cert.icon}></i>
                                </div>
                                <div className="edu-summary">
                                    <h3 className="edu-institution-name">{cert.degree}</h3>
                                    <span className="edu-year-badge">{cert.year}</span>
                                </div>
                                <div className="edu-toggle">
                                    <i className={`fas fa-chevron-down ${expandedIndex === index ? 'rotate' : ''}`}></i>
                                </div>
                            </div>

                            <div className={`edu-content ${expandedIndex === index ? 'expanded' : ''}`}>
                                <div className="edu-content-inner">
                                    <h4 className="edu-degree">{cert.institution}</h4>
                                    {cert.location && <p className="edu-location"><i className="fas fa-link"></i> {cert.location}</p>}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Certifications;
