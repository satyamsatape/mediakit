import React, { useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Box,
  OrbitControls,
  Environment,
  useGLTF,
  MeshDistortMaterial,
} from "@react-three/drei";
import { motion } from "framer-motion";
import "./ThreeDModel.css";

// 3D Rotating Cube Component
const RotatingCube = () => {
  const meshRef = useRef();

  useFrame((state, delta) => {
    meshRef.current.rotation.x += delta * 0.3;
    meshRef.current.rotation.y += delta * 0.5;
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <MeshDistortMaterial
        color="#c8a87c"
        roughness={0.1}
        metalness={0.8}
        distort={0.2}
        speed={0.5}
      />
    </mesh>
  );
};

const ThreeDModel = () => {
  const sectionRef = useRef(null);

  return (
    <section className="three-d-section" id="contact" ref={sectionRef}>
      <div className="container">
        <motion.div
          className="three-d-content"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="section-title">
            Explore Our <span className="gold-text">Vision</span>
          </h2>
          <p className="section-description">
            Interactive 3D visualization of our design philosophy
          </p>
        </motion.div>

        <motion.div
          className="three-d-container"
          initial={{ scale: 0.8, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <Canvas
            camera={{ position: [0, 0, 5], fov: 45 }}
            className="three-d-canvas"
          >
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            <pointLight position={[-10, -10, -10]} intensity={0.5} />
            <RotatingCube />
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              autoRotate={false}
            />
            <Environment preset="city" />
          </Canvas>
        </motion.div>
      </div>
    </section>
  );
};

export default ThreeDModel;
