import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Education from './components/Education';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Certifications from './components/Certifications';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Socials from './components/Socials';
import './index.css';

function App() {
  return (
    <div className="App">
      <Navbar />
      <div className="app-content fade-in">
        <Hero />
        <Socials />
        <About />
        <Experience />
        <Education />
        <Certifications />
        <Skills />
        <Projects />
        <Contact />
      </div>
    </div>
  );
}

export default App;
