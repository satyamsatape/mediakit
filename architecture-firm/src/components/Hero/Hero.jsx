import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import "./Hero.css";

const Hero = () => {
  const heroRef = useRef(null);
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: [0.6, 0.05, 0.01, 0.9],
      },
    },
  };

  const buttonVariants = {
    hover: {
      scale: 1.05,
      transition: { duration: 0.3 },
    },
    tap: {
      scale: 0.95,
    },
  };

  return (
    <section className="hero" id="home" ref={heroRef}>
      <div className="hero-overlay"></div>

      <motion.div
        className="container hero-content"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h1 className="hero-title" variants={itemVariants}>
          <span className="title-line">Architecture</span>
          <span className="title-line gold">That Inspires</span>
        </motion.h1>

        <motion.p className="hero-description" variants={itemVariants}>
          We create spaces that blend functionality with aesthetic excellence,
          transforming visions into architectural masterpieces.
        </motion.p>

        <motion.div className="hero-buttons" variants={itemVariants}>
          <motion.button
            className="btn-primary"
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
          >
            View Our Work
          </motion.button>
          <motion.button
            className="btn-secondary"
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
          >
            Contact Us
          </motion.button>
        </motion.div>

        <motion.div className="hero-stats" variants={itemVariants}>
          <div className="stat">
            <span className="stat-number">150+</span>
            <span className="stat-label">Projects</span>
          </div>
          <div className="stat">
            <span className="stat-number">12</span>
            <span className="stat-label">Awards</span>
          </div>
          <div className="stat">
            <span className="stat-number">8</span>
            <span className="stat-label">Countries</span>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
