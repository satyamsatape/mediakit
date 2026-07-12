import React, { useEffect, useRef } from "react";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";
import aboutImage from "../../assets/images/about-image.jpg";
import "./About.css";

const About = () => {
  const controls = useAnimation();
  const [ref, inView] = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  useEffect(() => {
    if (inView) {
      controls.start("visible");
    }
  }, [controls, inView]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6 },
    },
  };

  return (
    <section className="about" id="about" ref={ref}>
      <motion.div
        className="container"
        variants={containerVariants}
        initial="hidden"
        animate={controls}
      >
        <motion.div className="about-grid" variants={itemVariants}>
          <div className="about-image">
            <div className="image-placeholder">
              <img src={aboutImage} alt="About" className="about-img" />
            </div>
          </div>

          <div className="about-content">
            <motion.span className="section-subtitle" variants={itemVariants}>
              About Us
            </motion.span>
            <motion.h2 className="section-title" variants={itemVariants}>
              Crafting Spaces,
              <br />
              <span className="gold-text">Building Dreams</span>
            </motion.h2>
            <motion.p className="about-text" variants={itemVariants}>
              At AURA Architects, we believe that architecture is more than just
              buildings—it's about creating experiences. Our team of visionary
              architects and designers collaborate to bring innovative concepts
              to life.
            </motion.p>
            <motion.p className="about-text" variants={itemVariants}>
              With over 150 successful projects across the globe, we've
              established ourselves as leaders in sustainable and contemporary
              design.
            </motion.p>

            <motion.div className="about-features" variants={itemVariants}>
              <div className="feature">
                <span className="feature-icon">✦</span>
                <div>
                  <h4>Innovation</h4>
                  <p>Pushing boundaries with cutting-edge design</p>
                </div>
              </div>
              <div className="feature">
                <span className="feature-icon">✦</span>
                <div>
                  <h4>Sustainability</h4>
                  <p>Eco-friendly solutions for a better future</p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default About;
