import React from "react";
import "./About.css";

const About = () => {
  return (
    <section id="about" className="about-section">
      <div className="container">

        <h2 className="section-title">About Me</h2>

        <div className="about-content">
          <div className="about-text">

            <p>
              Hi, I am <strong>Sonali Bhaskar Lagad</strong>, an 
              <strong> AWS Cloud & DevOps Engineer</strong> from India. I am passionate about 
              <strong> cloud infrastructure, automation, and modern DevOps practices</strong>.
            </p>

            <p>
              I am a Cloud Computing fresher with hands-on experience deploying and managing <strong>AWS infrastructure, Linux servers, and CI/CD pipelines</strong>. I recently completed a Cloud Computing internship working on website hosting, Dockerized deployments, and AWS VPC peering.
            </p>

            <p>
              I am skilled in working with <strong>AWS, Docker, Kubernetes, Terraform, Jenkins, and Linux</strong>
              to build scalable, secure, and automated cloud solutions.
            </p>

            <p>
              I am seeking an entry-level Cloud / DevOps Engineer role to apply and grow my technical expertise. I am a <strong>continuous learner</strong> who is always exploring new tools and technologies, and I am open to relocating for the right opportunity.
            </p>

          </div>
        </div>

      </div>
    </section>
  );
};

export default About;
