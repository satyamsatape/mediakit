import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";
import "./Projects.css";

import project1 from "../../assets/images/project1.jpg";
import project2 from "../../assets/images/project2.jpg";
import project3 from "../../assets/images/project3.jpg";

const Projects = () => {
  const controls = useAnimation();

  const [ref, inView] = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  useEffect(() => {
    if (inView) {
      controls.start("visible");
    }
  }, [controls, inView]);

  const projects = [
    {
      id: 1,
      title: "Skyline Tower",
      location: "Mumbai",
      category: "Residential",
      image: project1,
    },
    {
      id: 2,
      title: "Oasis Cultural Center",
      location: "Pune",
      category: "Cultural",
      image: project2,
    },
    {
      id: 3,
      title: "Green Valley Estate",
      location: "BKC",
      category: "Luxury Living",
      image: project3,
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
    hidden: {
      y: 50,
      opacity: 0,
    },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
      },
    },
  };

  return (
    <section className="projects" id="projects" ref={ref}>
      <div className="container">
        <motion.div
          initial="hidden"
          animate={controls}
          variants={containerVariants}
        >
          <motion.span className="section-subtitle" variants={itemVariants}>
            Our Portfolio
          </motion.span>

          <motion.h2 className="section-title" variants={itemVariants}>
            Featured Projects
          </motion.h2>
        </motion.div>

        <motion.div
          className="projects-grid"
          variants={containerVariants}
          initial="hidden"
          animate={controls}
        >
          {projects.map((project) => (
            <motion.div
              key={project.id}
              className="project-card"
              variants={itemVariants}
              whileHover={{ y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="project-image">
                <img
                  src={project.image}
                  alt={project.title}
                  className="project-img"
                />

                <div className="project-overlay">
                  <span className="project-category">{project.category}</span>
                </div>
              </div>

              <div className="project-info">
                <h3>{project.title}</h3>
                <p>{project.location}</p>

                <motion.button className="project-link" whileHover={{ x: 5 }}>
                  View Project →
                </motion.button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Projects;
