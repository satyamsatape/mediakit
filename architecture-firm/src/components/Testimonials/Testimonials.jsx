import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";
import "./Testimonials.css";

const Testimonials = () => {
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

  const testimonials = [
    {
      quote:
        "AURA Architects transformed our vision into reality. Their attention to detail and innovative approach exceeded our expectations.",
      author: "Sarah Johnson",
      role: "CEO, GreenSpace Inc.",
    },
    {
      quote:
        "Working with AURA was a seamless experience. They understood our needs and delivered a design that perfectly captures our brand identity.",
      author: "Michael Chen",
      role: "Founder, Urban Living",
    },
    {
      quote:
        "The team at AURA brings creativity and professionalism to every project. We're thrilled with the results of our new headquarters.",
      author: "Emma Williams",
      role: "Director, Heritage Group",
    },
  ];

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
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6 },
    },
  };

  return (
    <section className="testimonials" ref={ref}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={controls}
          variants={containerVariants}
        >
          <motion.span className="section-subtitle" variants={itemVariants}>
            Testimonials
          </motion.span>
          <motion.h2 className="section-title" variants={itemVariants}>
            What Our Clients Say
          </motion.h2>
        </motion.div>

        <motion.div
          className="testimonials-grid"
          variants={containerVariants}
          initial="hidden"
          animate={controls}
        >
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              className="testimonial-card"
              variants={itemVariants}
              whileHover={{ y: -5 }}
            >
              <div className="quote-mark">"</div>
              <p className="testimonial-quote">{testimonial.quote}</p>
              <div className="testimonial-author">
                <div className="author-info">
                  <h4>{testimonial.author}</h4>
                  <span>{testimonial.role}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
