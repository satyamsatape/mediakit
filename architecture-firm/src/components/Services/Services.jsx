import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";
import "./Services.css";

const Services = () => {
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

  const services = [
    {
      icon: "🏛️",
      title: "Architectural Design",
      description:
        "Innovative and functional building designs that push creative boundaries.",
    },
    {
      icon: "🌿",
      title: "Interior Design",
      description:
        "Creating harmonious interior spaces that reflect your unique style.",
    },
    {
      icon: "♻️",
      title: "Sustainable Planning",
      description:
        "Eco-conscious solutions for a greener, more sustainable future.",
    },
    {
      icon: "📐",
      title: "Urban Planning",
      description:
        "Strategic planning for cohesive and vibrant urban environments.",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6 },
    },
  };

  return (
    <section className="services" id="services" ref={ref}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={controls}
          variants={containerVariants}
        >
          <motion.span className="section-subtitle" variants={itemVariants}>
            What We Do
          </motion.span>
          <motion.h2 className="section-title" variants={itemVariants}>
            Our Services{" "}
          </motion.h2>
        </motion.div>

        <motion.div
          className="services-grid"
          variants={containerVariants}
          initial="hidden"
          animate={controls}
        >
          {services.map((service, index) => (
            <motion.div
              key={index}
              className="service-card"
              variants={itemVariants}
              whileHover={{
                y: -10,
                transition: { duration: 0.3 },
              }}
            >
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <motion.div
                className="service-hover-line"
                initial={{ width: 0 }}
                whileHover={{ width: "100%" }}
                transition={{ duration: 0.3 }}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Services;
