import React from 'react';
import './Skills.css';

const Skills = () => {
    const skillCategories = [
        {
            title: "Cloud (AWS)",
            icon: "fab fa-aws",
            color: "#ff9900",
            skills: ["EC2", "S3", "IAM", "VPC", "VPC Peering", "RDS", "ELB", "Auto Scaling", "Route 53", "ECS", "Lambda", "API Gateway", "CloudWatch", "SNS"]
        },
        {
            title: "DevOps & Tools",
            icon: "fas fa-cogs",
            color: "#2496ed",
            skills: ["Docker", "Docker Compose", "Git", "Jenkins", "Kubernetes", "Terraform", "Ansible", "CI/CD Pipelines", "IaC", "GitHub Actions"]
        },
        {
            title: "Linux Administration",
            icon: "fab fa-linux",
            color: "#fcc624",
            skills: ["User & Group Management", "File Permissions", "Bash Scripting", "Process & Package Management", "Disk Management", "Service Management", "SSH", "System Monitoring", "Troubleshooting"]
        },
        {
            title: "Networking",
            icon: "fas fa-network-wired",
            color: "#1572b6",
            skills: ["TCP/IP", "OSI Model", "DNS", "HTTP/HTTPS", "IP Addressing", "Subnetting", "Routing", "Switching", "Network Troubleshooting"]
        }
    ];

    return (
        <section id="skills" className="skills-section">
            <div className="container">
                <h2 className="section-title">Technical Skills</h2>
                <div className="skills-container">
                    {skillCategories.map((category, index) => (
                        <div key={index} className="skill-category-card">
                            <h3 className="category-title">
                                <i className={`${category.icon} category-icon`} style={{ color: category.color }}></i> 
                                {category.title}
                            </h3>
                            <div className="skill-badges">
                                {category.skills.map((skill, i) => (
                                    <span key={i} className="skill-badge">{skill}</span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Skills;
