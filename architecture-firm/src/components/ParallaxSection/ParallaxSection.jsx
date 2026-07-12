import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import "./ParallaxSection.css";

const ParallaxSection = () => {
  const sectionRef = useRef(null);
  const textRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.pageYOffset;
      const section = sectionRef.current;

      if (section) {
        const rect = section.getBoundingClientRect();
        const speed = 0.5;

        if (textRef.current) {
          textRef.current.style.transform = `translateY(${rect.top * speed}px)`;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="parallax-section" ref={sectionRef}>
      <div className="parallax-bg"></div>
      <div className="parallax-overlay"></div>

      <div className="container parallax-content" ref={textRef}>
        <motion.h2
          className="parallax-title"
          initial={{ scale: 0.8, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          Designing Tomorrow's
          <br />
          <span className="gold-text">Landmarks Today</span>
        </motion.h2>

        <motion.p
          className="parallax-text"
          initial={{ y: 30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
        >
          Every project is a testament to our commitment to excellence and
          innovation.
        </motion.p>

        <motion.button
          className="btn-primary"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          viewport={{ once: true }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Start Your Project
        </motion.button>
      </div>
    </section>
  );
};

export default ParallaxSection;
