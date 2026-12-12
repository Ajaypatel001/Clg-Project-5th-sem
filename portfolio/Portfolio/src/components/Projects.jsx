import React, { useState } from 'react';
import './Projects.css';

const Projects = () => {
    const [visible, setVisible] = useState(3);
    const [expandedIndex, setExpandedIndex] = useState(null);

    const toggleAccordion = (index) => {
        setExpandedIndex(expandedIndex === index ? null : index);
    };

    const projectList = [
        {
            title: "AWS Three-Tier Web Architecture",
            category: "Cloud Architecture",
            description: "Designed and deployed a scalable three-tier web architecture on AWS.",
            details: {
                why: "To maintain high availability and performance under variable traffic.",
                features: [
                    "Public-facing ALB for Frontend",
                    "Nginx & React.js frontend tier",
                    "Internal-facing ALB for Backend",
                    "Node.js application tier",
                    "Amazon Aurora MySQL Multi-AZ database",
                    "Load balancing, health checks, and Auto Scaling Groups",
                    "Network and security configuration"
                ],
                techStack: "AWS EC2, VPC, Application Load Balancer, Auto Scaling, Nginx, React.js, Node.js, Aurora MySQL, Multi-AZ"
            },
            tech: ["AWS EC2", "VPC", "ALB", "Auto Scaling", "Aurora MySQL", "React", "Node.js"],
            github: "#",
            demo: "#",
            icon: "fas fa-server"
        },
        {
            title: "Serverless Feedback Form with PDF Uploads",
            category: "Serverless AWS",
            description: "Real-world serverless AWS feedback management system with optional PDF uploads and email notifications.",
            details: {
                why: "To securely store uploaded files, save feedback data, and send automated admin email notifications using serverless technologies.",
                features: [
                    "REST APIs with Amazon API Gateway and AWS Lambda (Python)",
                    "Amazon S3 for file storage and frontend hosting",
                    "DynamoDB for NoSQL data management",
                    "Amazon SES for email notifications",
                    "CloudFront for content delivery",
                    "Automated frontend deployment using GitHub Actions CI/CD"
                ],
                techStack: "AWS Lambda (Python), API Gateway, S3, CloudFront, DynamoDB, SES, GitHub Actions"
            },
            tech: ["AWS Lambda", "API Gateway", "S3", "CloudFront", "DynamoDB", "SES", "GitHub Actions"],
            github: "#",
            demo: "#",
            icon: "fas fa-cloud"
        }
    ];

    const showMoreProjects = () => {
        setVisible((prevValue) => prevValue + 3);
    };

    const showLessProjects = () => {
        setVisible(3);
        setExpandedIndex(null);
    };

    return (
        <section id="projects" className="projects-section">
            <div className="container">
                <h2 className="section-title">Projects <span className="count">({projectList.length})</span></h2>
                <div className="projects-list">
                    {projectList.slice(0, visible).map((project, index) => (
                        <div
                            key={index}
                            className={`project-item ${expandedIndex === index ? 'active' : ''}`}
                            onClick={() => toggleAccordion(index)}
                        >
                            <div className="project-header">
                                <div className="project-img-placeholder">
                                    <i className={project.icon}></i>
                                </div>
                                <div className="project-info">
                                    <h3>{project.title} <span className="category-tag">{project.category}</span></h3>
                                    <p className="project-desc-short">{project.description}</p>
                                </div>
                                <div className="project-toggle">
                                    <i className={`fas fa-chevron-down ${expandedIndex === index ? 'rotate' : ''}`}></i>
                                </div>
                            </div>

                            <div className={`project-extended ${expandedIndex === index ? 'expanded' : ''}`}>
                                <div className="project-extended-inner">
                                    <div className="detail-row">
                                        <strong>Why I built this:</strong>
                                        <p>{project.details.why}</p>
                                    </div>
                                    <div className="detail-row">
                                        <strong>Key Features:</strong>
                                        <ul>
                                            {project.details.features.map((feat, i) => (
                                                <li key={i}>{feat}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="detail-row">
                                        <strong>Tech Stack:</strong>
                                        <p className="tech-highlight">{project.details.techStack}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="project-footer">
                                <div className="tech-stack-mini">
                                    {project.tech.map((t, i) => (
                                        <span key={i} className="mini-tag">{t}</span>
                                    ))}
                                </div>
                                <div className="project-actions">
                                    <a href={project.github} className="btn-project btn-github" onClick={(e) => e.stopPropagation()}>
                                        <i className="fab fa-github"></i> GitHub
                                    </a>
                                    <a href={project.demo} className="btn-project btn-demo" onClick={(e) => e.stopPropagation()}>
                                        <i className="fas fa-external-link-alt"></i> Live Demo
                                    </a>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="projects-actions" style={{ textAlign: 'center', marginTop: '2rem' }}>
                    {visible < projectList.length ? (
                        <button className="btn show-more-btn" onClick={showMoreProjects}>
                            Show More <i className="fas fa-chevron-down"></i>
                        </button>
                    ) : (
                        visible > 3 && (
                            <button className="btn show-more-btn" onClick={showLessProjects}>
                                Show Less <i className="fas fa-chevron-up"></i>
                            </button>
                        )
                    )}
                </div>
            </div>
        </section>
    );
};

export default Projects;
