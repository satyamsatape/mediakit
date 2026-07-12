import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import './App.css';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import Projects from './components/Projects/Projects';
import Services from './components/Services/Services';
import ParallaxSection from './components/ParallaxSection/ParallaxSection';
import ThreeDModel from './components/ThreeDModel/ThreeDModel';
import Testimonials from './components/Testimonials/Testimonials';
import Footer from './components/Footer/Footer';

function App() {
  useEffect(() => {
    // Page load animation
    document.body.style.opacity = '0';
    document.body.style.animation = 'fadeIn 1s ease forwards';
  }, []);

  return (
    <motion.div 
      className="App"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <Navbar />
      <Hero />
      <About />
      <Projects />
      <Services />
      <ParallaxSection />
      <ThreeDModel />
      <Testimonials />
      <Footer />
    </motion.div>
  );
}

export default App;