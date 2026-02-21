import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export default function ScrollRevealText({ text, className = '', tag = 'span' }) {
      const ref = useRef(null);
      const isInView = useInView(ref, { once: true, margin: '-50px' });
      const words = text.split(' ');

      const Tag = tag;

      return (
            <Tag ref={ref} className={className}>
                  {words.map((word, i) => (
                        <span key={i} className="inline-block overflow-hidden mr-[0.3em]">
                              <motion.span
                                    className="inline-block"
                                    initial={{ y: '110%', rotateX: -80 }}
                                    animate={isInView ? { y: 0, rotateX: 0 } : { y: '110%', rotateX: -80 }}
                                    transition={{
                                          duration: 0.6,
                                          delay: i * 0.06,
                                          ease: [0.22, 1, 0.36, 1],
                                    }}
                                    style={{ transformOrigin: 'bottom' }}
                              >
                                    {word}
                              </motion.span>
                        </span>
                  ))}
            </Tag>
      );
}
