import { useEffect, useRef } from 'react';

export default function ParticleField() {
      const canvasRef = useRef(null);

      useEffect(() => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            let animationId;
            let particles = [];
            let mouse = { x: -1000, y: -1000 };
            let isVisible = true;
            let lastFrameTime = 0;

            const PARTICLE_COUNT = 50;
            const CONNECTION_DISTANCE = 100;
            const MOUSE_RADIUS = 150;
            const MOUSE_REPEL_FORCE = 0.8;
            const FRAME_INTERVAL = 1000 / 30; // Cap at 30fps

            const resize = () => {
                  const dpr = window.devicePixelRatio || 1;
                  canvas.width = window.innerWidth * dpr;
                  canvas.height = window.innerHeight * dpr;
                  canvas.style.width = window.innerWidth + 'px';
                  canvas.style.height = window.innerHeight + 'px';
                  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            };

            const initParticles = () => {
                  particles = [];
                  for (let i = 0; i < PARTICLE_COUNT; i++) {
                        particles.push({
                              x: Math.random() * window.innerWidth,
                              y: Math.random() * window.innerHeight,
                              vx: (Math.random() - 0.5) * 0.3,
                              vy: (Math.random() - 0.5) * 0.3,
                              size: Math.random() * 1.5 + 0.5,
                              opacity: Math.random() * 0.3 + 0.1,
                        });
                  }
            };

            const handleMouse = (e) => {
                  mouse.x = e.clientX;
                  mouse.y = e.clientY;
            };

            const handleVisibility = () => {
                  isVisible = !document.hidden;
                  if (isVisible) {
                        lastFrameTime = 0;
                        animationId = requestAnimationFrame(draw);
                  }
            };

            const draw = (timestamp) => {
                  if (!isVisible) return;

                  // Throttle to ~30fps
                  if (lastFrameTime && timestamp - lastFrameTime < FRAME_INTERVAL) {
                        animationId = requestAnimationFrame(draw);
                        return;
                  }
                  lastFrameTime = timestamp;

                  const w = window.innerWidth;
                  const h = window.innerHeight;
                  ctx.clearRect(0, 0, w, h);

                  for (let i = 0; i < particles.length; i++) {
                        const p = particles[i];

                        // Mouse repulsion
                        const dx = p.x - mouse.x;
                        const dy = p.y - mouse.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < MOUSE_RADIUS && dist > 0) {
                              const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS * MOUSE_REPEL_FORCE;
                              p.vx += (dx / dist) * force;
                              p.vy += (dy / dist) * force;
                        }

                        // Damping
                        p.vx *= 0.98;
                        p.vy *= 0.98;

                        // Move
                        p.x += p.vx;
                        p.y += p.vy;

                        // Wrap around edges
                        if (p.x < 0) p.x = w;
                        if (p.x > w) p.x = 0;
                        if (p.y < 0) p.y = h;
                        if (p.y > h) p.y = 0;

                        // Draw particle
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
                        ctx.fill();

                        // Draw connections — only for particles near cursor
                        if (dist > MOUSE_RADIUS * 3) continue;

                        for (let j = i + 1; j < particles.length; j++) {
                              const p2 = particles[j];
                              const ddx = p.x - p2.x;
                              const ddy = p.y - p2.y;
                              const d = Math.sqrt(ddx * ddx + ddy * ddy);
                              if (d < CONNECTION_DISTANCE) {
                                    const alpha = (1 - d / CONNECTION_DISTANCE) * 0.08;
                                    ctx.beginPath();
                                    ctx.moveTo(p.x, p.y);
                                    ctx.lineTo(p2.x, p2.y);
                                    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
                                    ctx.lineWidth = 0.5;
                                    ctx.stroke();
                              }
                        }
                  }

                  animationId = requestAnimationFrame(draw);
            };

            resize();
            initParticles();
            animationId = requestAnimationFrame(draw);

            window.addEventListener('resize', () => { resize(); initParticles(); });
            window.addEventListener('mousemove', handleMouse);
            document.addEventListener('visibilitychange', handleVisibility);

            return () => {
                  cancelAnimationFrame(animationId);
                  window.removeEventListener('resize', resize);
                  window.removeEventListener('mousemove', handleMouse);
                  document.removeEventListener('visibilitychange', handleVisibility);
            };
      }, []);

      return (
            <canvas
                  ref={canvasRef}
                  className="fixed inset-0 pointer-events-none z-0"
                  style={{ opacity: 0.6 }}
            />
      );
}
