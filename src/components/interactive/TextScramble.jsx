import { useState, useEffect, useRef, useCallback } from 'react';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*!?<>{}[]';

export default function TextScramble({ text, className = '', delay = 0, speed = 30 }) {
      const [displayed, setDisplayed] = useState('');
      const [started, setStarted] = useState(false);
      const frameRef = useRef(null);
      const iterationRef = useRef(0);

      useEffect(() => {
            const timer = setTimeout(() => setStarted(true), delay);
            return () => clearTimeout(timer);
      }, [delay]);

      useEffect(() => {
            if (!started) return;

            iterationRef.current = 0;
            const totalIterations = text.length * 3; // 3 scramble passes per character

            const scramble = () => {
                  iterationRef.current++;
                  const progress = iterationRef.current / 3;

                  const result = text
                        .split('')
                        .map((char, i) => {
                              if (char === ' ') return ' ';
                              if (i < progress) return char; // resolved
                              return CHARS[Math.floor(Math.random() * CHARS.length)]; // still scrambling
                        })
                        .join('');

                  setDisplayed(result);

                  if (iterationRef.current < totalIterations) {
                        frameRef.current = setTimeout(scramble, speed);
                  } else {
                        setDisplayed(text);
                  }
            };

            scramble();

            return () => {
                  if (frameRef.current) clearTimeout(frameRef.current);
            };
      }, [text, started, speed]);

      if (!started) {
            return (
                  <span className={className}>
                        {text.split('').map((c, i) => (
                              <span key={i} style={{ opacity: 0 }}>{c}</span>
                        ))}
                  </span>
            );
      }

      return <span className={className}>{displayed}</span>;
}
