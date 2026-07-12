import React from "react";
import { motion } from "framer-motion";
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaLinkedin,
} from "react-icons/fa";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo">
              <span className="logo-icon">◈</span>
              <span className="logo-text">AURA</span>
              <span className="logo-sub">Architects</span>
            </div>
            <p className="footer-description">
              Creating architectural masterpieces that inspire and endure.
            </p>
          </div>

          <div className="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li>
                <a href="#home">Home</a>
              </li>
              <li>
                <a href="#about">About</a>
              </li>
              <li>
                <a href="#projects">Projects</a>
              </li>
              <li>
                <a href="#services">Services</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>
          </div>

          <div className="footer-contact">
            <h4>Get In Touch</h4>
            <ul>
              <li>
                <FaEnvelope className="contact-icon" /> info@auraarchitects.com
              </li>
              <li>
                <FaPhone className="contact-icon" /> +1 (555) 123-4567
              </li>
              <li>
                <FaMapMarkerAlt className="contact-icon" /> 123 Design Street,
              </li>
            </ul>
          </div>

          <div className="footer-social">
            <h4>Follow Us</h4>
            <div className="social-icons">
              <motion.a
                href="#"
                className="social-icon"
                whileHover={{ scale: 1.2, y: -3 }}
                whileTap={{ scale: 0.9 }}
                aria-label="Facebook"
              >
                <FaFacebook />
              </motion.a>
              <motion.a
                href="#"
                className="social-icon"
                whileHover={{ scale: 1.2, y: -3 }}
                whileTap={{ scale: 0.9 }}
                aria-label="Instagram"
              >
                <FaInstagram />
              </motion.a>
              <motion.a
                href="#"
                className="social-icon"
                whileHover={{ scale: 1.2, y: -3 }}
                whileTap={{ scale: 0.9 }}
                aria-label="Twitter"
              >
                <FaTwitter />
              </motion.a>
              <motion.a
                href="#"
                className="social-icon"
                whileHover={{ scale: 1.2, y: -3 }}
                whileTap={{ scale: 0.9 }}
                aria-label="LinkedIn"
              >
                <FaLinkedin />
              </motion.a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2024 AURA Architects. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
