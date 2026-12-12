import React from 'react';
import './Contact.css';

const Contact = () => {
    const [status, setStatus] = React.useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('sending');
        
        const formData = new FormData(e.target);
        const name = formData.get('name');
        const email = formData.get('email');
        const message = formData.get('message');
        
        try {
            // Append captcha bypass for AJAX calls
            formData.append("_captcha", "false");
            
            const response = await fetch("https://formsubmit.co/ajax/lagadsonali142003@gmail.com", {
                method: "POST",
                headers: { 
                    'Accept': 'application/json'
                },
                body: formData
            });

            if (response.ok) {
                setStatus('success');
                e.target.reset(); // Clear form fields
            } else {
                setStatus('error');
            }
        } catch (error) {
            setStatus('error');
        }
        
        // Hide message after 5 seconds
        setTimeout(() => {
            setStatus('');
        }, 5000);
    };

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    return (
        <section id="contact" className="contact-section">
            <div className="container">
                <h2 className="section-title">Contact</h2>

                <div className="contact-wrapper">
                    <div className="contact-left">
                        <h3 className="contact-heading">Let's Build Something Great Together</h3>
                        <div className="availability-badge">
                            <span className="pulse-dot"></span>
                            Available for DevOps / Cloud Opportunities
                        </div>
                        <h2 className="contact-heading">Let's Connect</h2>
                        <p className="contact-description">
                            I am always open to discussing new projects, creative ideas, or opportunities. 
                            With expertise in DevOps, Cloud Architecture, AWS, CI/CD pipelines, and scalable infrastructure, 
                            I can help build and deliver reliable solutions.
                            With expertise in DevOps, Cloud Infrastructure, AWS, CI/CD pipelines, Docker, Kubernetes, Terraform, and automation, 
                            I can help build and deliver reliable, scalable solutions.
                        </p>
                        <div className="contact-info-list">
                            <a href="mailto:lagadsonali142003@gmail.com" className="info-item">
                                <span className="info-icon"><i className="fas fa-envelope"></i></span>
                                <span>lagadsonali142003@gmail.com</span>
                            </a>
                            <a href="https://www.linkedin.com/in/ajay-patel-622298318/" target="_blank" rel="noreferrer" className="info-item">
                                <span className="info-icon"><i className="fab fa-linkedin"></i></span>
                                <span>LinkedIn Profile</span>
                            </a>
                            <a href="https://github.com/Ajaypatel001" target="_blank" rel="noreferrer" className="info-item">
                                <span className="info-icon"><i className="fab fa-github"></i></span>
                                <span>GitHub Profile</span>
                            </a>
                        </div>
                    </div>

                    <div className="contact-right">
                        <div className="contact-container">
                            <form className="contact-form" onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label htmlFor="name">Name</label>
                                    <input type="text" id="name" name="name" placeholder="Your Name" required />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="email">Email</label>
                                    <input type="email" id="email" name="email" placeholder="Your Email" required />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="message">Message</label>
                                    <textarea id="message" name="message" rows="4" placeholder="Your message ..." required></textarea>
                                </div>

                                <button type="submit" className="btn submit-btn" disabled={status === 'sending'}>
                                    {status === 'sending' ? 'Sending...' : 'Send Message \u2192'}
                                </button>
                                
                                {status === 'success' && <div className="status-msg success">Message Sent Successfully!</div>}
                                {status === 'error' && <div className="status-msg error">Oops! There was a problem. Try again.</div>}
                            </form>
                        </div>
                    </div>
                </div>

                <div className="footer-divider"></div>

                <footer className="professional-footer">
                    <div className="footer-content">
                        <p className="footer-copyright">© {new Date().getFullYear()} Sonali Bhaskar Lagad. All rights reserved.</p>
                        <div className="footer-links">
                            <a href="#" target="_blank" rel="noreferrer" className="footer-icon">
                                <i className="fab fa-github"></i>
                            </a>
                            <a href="#" target="_blank" rel="noreferrer" className="footer-icon">
                                <i className="fab fa-linkedin"></i>
                            </a>
                        </div>
                        <button onClick={scrollToTop} className="back-to-top">
                            <i className="fas fa-arrow-up"></i> Back to top
                        </button>
                    </div>
                </footer>
            </div>
        </section>
    );
};

export default Contact;
