import React from 'react';
import './Education.css';

const Education = () => {
    const [expandedIndex, setExpandedIndex] = React.useState(null);

    const toggleAccordion = (index) => {
        setExpandedIndex(expandedIndex === index ? null : index);
    };

    const educationList = [
        {
            institution: "Agasti Institute of Management, Computer Application and Research, Akole",
            degree: "Master of Computer Applications (MCA) - SPPU",
            year: "2024 – 2026",
            location: "Ahilyanagar, Maharashtra (CGPA: 7.31 / 10)",
            icon: "fas fa-graduation-cap"
        },
        {
            institution: "Agasti Institute of Management, Computer Application and Research, Akole",
            degree: "Bachelor of Science (B.Sc.) - SPPU",
            year: "2021 – 2024",
            location: "Akole, Maharashtra (CGPA: 8.42 / 10)",
            icon: "fas fa-university"
        },
        {
            institution: "Shramik Junior College, Sangamner",
            degree: "12th (HSC)",
            year: "2020 – 2021",
            location: "Sangamner, Maharashtra (78.67%)",
            icon: "fas fa-school"
        },
        {
            institution: "Mahalaxmi Sec. & Higher Sec. School, Pimpalgaon Nakvinda",
            degree: "10th (SSC)",
            year: "2018 – 2019",
            location: "Pimpalgaon Nakvinda (76%)",
            icon: "fas fa-school"
        }
    ];

    return (
        <section id="education" className="education-section">
            <div className="container">
                <h2 className="section-title">Education</h2>
                <div className="education-list">
                    {educationList.map((edu, index) => (
                        <div
                            key={index}
                            className={`education-item ${expandedIndex === index ? 'active' : ''}`}
                            onClick={() => toggleAccordion(index)}
                        >
                            <div className="edu-header">
                                <div className="edu-icon-compact">
                                    <i className={edu.icon}></i>
                                </div>
                                <div className="edu-summary">
                                    <h3 className="edu-institution-name">{edu.institution}</h3>
                                    <span className="edu-year-badge">{edu.year}</span>
                                </div>
                                <div className="edu-toggle">
                                    <i className={`fas fa-chevron-down ${expandedIndex === index ? 'rotate' : ''}`}></i>
                                </div>
                            </div>

                            <div className={`edu-content ${expandedIndex === index ? 'expanded' : ''}`}>
                                <div className="edu-content-inner">
                                    <h4 className="edu-degree">{edu.degree}</h4>
                                    {edu.location && <p className="edu-location"><i className="fas fa-map-marker-alt"></i> {edu.location}</p>}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Education;
