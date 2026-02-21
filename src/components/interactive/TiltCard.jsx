import { useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';

export default function TiltCard({ children, className = '', intensity = 10 }) {
      const ref = useRef(null);
      const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
      const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });
      const [isHovered, setIsHovered] = useState(false);

      const handleMouse = useCallback((e) => {
            if (!ref.current) return;
            const rect = ref.current.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;

            setTilt({
                  rotateY: (x - 0.5) * intensity,
                  rotateX: -(y - 0.5) * intensity,
            });
            setGlowPos({ x: x * 100, y: y * 100 });
      }, [intensity]);

      const handleLeave = useCallback(() => {
            setTilt({ rotateX: 0, rotateY: 0 });
            setIsHovered(false);
      }, []);

      return (
            <motion.div
                  ref={ref}
                  onMouseMove={handleMouse}
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={handleLeave}
                  animate={{
                        rotateX: tilt.rotateX,
                        rotateY: tilt.rotateY,
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  style={{ perspective: 1000, transformStyle: 'preserve-3d' }}
                  className={`relative ${className}`}
            >
                  {children}

                  {/* Inner glow that follows the mouse */}
                  <div
                        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
                        style={{
                              opacity: isHovered ? 1 : 0,
                              background: `radial-gradient(
            350px circle at ${glowPos.x}% ${glowPos.y}%,
            rgba(255, 255, 255, 0.06),
            transparent 60%
          )`,
                        }}
                  />

                  {/* Edge highlight based on tilt direction */}
                  <div
                        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
                        style={{
                              opacity: isHovered ? 0.5 : 0,
                              background: `linear-gradient(
            ${135 + tilt.rotateY * 5}deg,
            rgba(255, 255, 255, 0.04),
            transparent 50%
          )`,
                        }}
                  />
            </motion.div>
      );
}
