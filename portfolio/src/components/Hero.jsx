import React from 'react';
import './Hero.css';
import GlowingLogo from './GlowingLogo';
import profileImg from '../assets/profile.png';

const Hero = () => {
    return (
        <div className="hero-wrapper">
            {/* Animated Background */}
            <div className="hero-background">
                <div className="bg-shape shape-1"></div>
                <div className="bg-shape shape-2"></div>
                <div className="bg-shape shape-3"></div>
            </div>

            {/* Grid & Pulse UI */}
            <div className="hero-grid-overlay"></div>
            <div className="center-pulse"></div>

            <section id="home" className="hero-profile">
                <div className="container">
                    <div className="profile-card">
                        <div className="profile-header">
                            <div className="glass-logo">
                                <img
                                    src="/placeholder-photo.png"
                                    alt="Sonali Bhaskar Lagad"
                                    className="profile-pic anti-gravity"
                                />
                            </div>

                            <div className="profile-info">
                                <span className="last-updated">Last updated just now</span>
                                <h2 className="profile-name">
                                    Sonali Bhaskar Lagad <i className="fas fa-check-circle verified-badge"></i>
                                </h2>
                                <div className="bio-lines">
                                    <p className="bio-text line-1">AWS Cloud & DevOps Engineer.</p>
                                    <p className="bio-text line-2">Deploying and managing scalable AWS infrastructure.</p>
                                    <p className="bio-text line-3">Building secure, automated cloud solutions and CI/CD pipelines.</p>
                                </div>
                            </div>
                        </div>

                        <div className="profile-details-grid">
                            <div className="detail-item">
                                <span className="icon"><i className="fas fa-cloud"></i></span>
                                <span>AWS Cloud & DevOps Engineer</span>
                            </div>
                            <div className="detail-item">
                                <span className="icon"><i className="fas fa-briefcase"></i></span>
                                <span>Open to Relocate</span>
                            </div>
                            <div className="detail-item">
                                <span className="icon"><i className="fas fa-map-marker-alt"></i></span>
                                <span>Akole, Ahilyanagar, Maharashtra – 422601</span>
                            </div>
                            <div className="detail-item">
                                <span className="icon"><i className="fas fa-envelope"></i></span>
                                <a href="mailto:lagadsonali142003@gmail.com">lagadsonali142003@gmail.com</a>
                            </div>
                            <div className="detail-item">
                                    <span className="icon">
                                    <i className="fas fa-phone"></i>
                                    </span>
                                    <a href="tel:+919322127***">+91-9322127***</a>
                             </div>
                            <div className="detail-item">
                                <span className="icon"><i className="fas fa-globe"></i></span>
                                <a href="#">Portfolio</a>
                            </div>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
};

export default Hero;
