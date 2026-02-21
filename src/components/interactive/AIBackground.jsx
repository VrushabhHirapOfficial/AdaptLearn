import { useEffect, useRef, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';

// ── AI Keywords ──
const KEYWORDS = [
      'NLP', 'Deep Learning', 'Transformers', 'Machine Learning',
      'Neural Networks', 'Reinforcement Learning', 'Adaptive AI',
      'Spaced Repetition', 'Active Recall',
];

// ── Config ──
const PARTICLE_COUNT = 55;
const CONNECTION_DIST = 100;
const CURSOR_GLOW_RADIUS = 280;
const CURSOR_ATTRACT_RADIUS = 200;
const KEYWORD_PROXIMITY = 150;
const FRAME_INTERVAL = 1000 / 30; // Cap at 30fps

export default function AIBackground({ containerRef }) {
      const { theme } = useTheme();
      const isDark = theme === 'dark';
      const canvasRef = useRef(null);
      const keywordsRef = useRef(null);
      const mouse = useRef({ x: -1000, y: -1000 });
      const smoothMouse = useRef({ x: -1000, y: -1000 });
      const particles = useRef([]);
      const animFrame = useRef(null);
      const isVisibleRef = useRef(true);
      const lastFrameTime = useRef(0);

      // ── Init particles ──
      const initParticles = useCallback((w, h) => {
            const arr = [];
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                  arr.push({
                        x: Math.random() * w,
                        y: Math.random() * h,
                        vx: (Math.random() - 0.5) * 0.3,
                        vy: (Math.random() - 0.5) * 0.3,
                        baseRadius: Math.random() * 1.5 + 0.8,
                        radius: 0,
                        brightness: 0,
                        phase: Math.random() * Math.PI * 2,
                  });
            }
            particles.current = arr;
      }, []);

      useEffect(() => {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            let w, h;
            const dpr = window.devicePixelRatio || 1;

            // ── Resize ──
            const resize = () => {
                  const container = containerRef?.current || canvas.parentElement;
                  const rect = container.getBoundingClientRect();
                  w = rect.width;
                  h = rect.height;
                  canvas.width = w * dpr;
                  canvas.height = h * dpr;
                  canvas.style.width = w + 'px';
                  canvas.style.height = h + 'px';
                  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                  if (particles.current.length === 0) initParticles(w, h);
            };
            resize();
            window.addEventListener('resize', resize);

            // ── Mouse tracking ──
            const handleMouse = (e) => {
                  const container = containerRef?.current || canvas.parentElement;
                  const rect = container.getBoundingClientRect();
                  mouse.current = {
                        x: e.clientX - rect.left,
                        y: e.clientY - rect.top,
                  };
            };
            window.addEventListener('mousemove', handleMouse);

            // ── IntersectionObserver: pause when hero is off-screen ──
            const container = containerRef?.current || canvas.parentElement;
            const observer = new IntersectionObserver(
                  ([entry]) => {
                        isVisibleRef.current = entry.isIntersecting;
                        if (entry.isIntersecting) {
                              lastFrameTime.current = 0;
                              animFrame.current = requestAnimationFrame(draw);
                        }
                  },
                  { threshold: 0.05 }
            );
            if (container) observer.observe(container);

            // ── Visibility change: pause when tab is hidden ──
            const handleVisibility = () => {
                  if (document.hidden) {
                        isVisibleRef.current = false;
                  } else {
                        // Re-check intersection before resuming
                        const rect = container?.getBoundingClientRect();
                        if (rect && rect.bottom > 0 && rect.top < window.innerHeight) {
                              isVisibleRef.current = true;
                              lastFrameTime.current = 0;
                              animFrame.current = requestAnimationFrame(draw);
                        }
                  }
            };
            document.addEventListener('visibilitychange', handleVisibility);

            // ── Keyword proximity check ──
            const updateKeywords = () => {
                  if (!keywordsRef.current) return;
                  const els = keywordsRef.current.children;
                  for (let i = 0; i < els.length; i++) {
                        const el = els[i];
                        const rect = el.getBoundingClientRect();
                        const containerRect = (containerRef?.current || canvas.parentElement).getBoundingClientRect();
                        const cx = rect.left + rect.width / 2 - containerRect.left;
                        const cy = rect.top + rect.height / 2 - containerRect.top;
                        const dx = smoothMouse.current.x - cx;
                        const dy = smoothMouse.current.y - cy;
                        const dist = Math.sqrt(dx * dx + dy * dy);

                        if (dist < KEYWORD_PROXIMITY) {
                              const intensity = 1 - dist / KEYWORD_PROXIMITY;
                              el.style.opacity = 0.15 + intensity * 0.7;
                              el.style.filter = `blur(${(1 - intensity) * 1.5}px)`;
                              el.style.transform = `translate(${el.dataset.ox}px, ${el.dataset.oy}px) scale(${1 + intensity * 0.08})`;
                              el.style.textShadow = `0 0 ${intensity * 20}px rgba(140, 120, 255, ${intensity * 0.5})`;
                              el.style.fontWeight = intensity > 0.5 ? '600' : '400';
                              el.style.color = isDark
                                    ? `rgba(255, 255, 255, ${0.25 + intensity * 0.6})`
                                    : `rgba(30, 30, 50, ${0.4 + intensity * 0.6})`;
                        } else {
                              el.style.opacity = '';
                              el.style.filter = '';
                              el.style.transform = `translate(${el.dataset.ox}px, ${el.dataset.oy}px) scale(1)`;
                              el.style.textShadow = 'none';
                              el.style.fontWeight = '400';
                              el.style.color = '';
                        }
                  }
            };

            // ── Animation loop ──
            let time = 0;
            const draw = (timestamp) => {
                  if (!isVisibleRef.current) return;

                  // Throttle to ~30fps
                  if (lastFrameTime.current && timestamp - lastFrameTime.current < FRAME_INTERVAL) {
                        animFrame.current = requestAnimationFrame(draw);
                        return;
                  }
                  lastFrameTime.current = timestamp;

                  time += 0.005;

                  // Smooth cursor lerp
                  smoothMouse.current.x += (mouse.current.x - smoothMouse.current.x) * 0.08;
                  smoothMouse.current.y += (mouse.current.y - smoothMouse.current.y) * 0.08;

                  // ── Light Mode Background Pattern (Dotted Grid) ──
                  if (!isDark) {
                        ctx.fillStyle = '#F1F1F1';
                        ctx.fillRect(0, 0, w, h);

                        ctx.fillStyle = 'rgba(0, 0, 0, 0.09)'; // Darker grid for visibility
                        const gridSize = 30; // 30px grid
                        for (let gx = 0; gx < w; gx += gridSize) {
                              for (let gy = 0; gy < h; gy += gridSize) {
                                    ctx.beginPath();
                                    ctx.arc(gx, gy, 1, 0, Math.PI * 2);
                                    ctx.fill();
                              }
                        }
                  } else {
                        ctx.clearRect(0, 0, w, h);
                  }

                  const mx = smoothMouse.current.x;
                  const my = smoothMouse.current.y;

                  // ── 1. Cursor glow ──
                  // Light Mode: Dark subtle glow (shadow), Dark Mode: Blue/Purple glow
                  const glowGrad = ctx.createRadialGradient(mx, my, 0, mx, my, CURSOR_GLOW_RADIUS);
                  if (isDark) {
                        glowGrad.addColorStop(0, 'rgba(120, 100, 255, 0.06)');
                        glowGrad.addColorStop(0.3, 'rgba(100, 80, 220, 0.03)');
                        glowGrad.addColorStop(0.6, 'rgba(80, 60, 200, 0.01)');
                        glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                  } else {
                        // Light Mode: Subtle dark shadow
                        glowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.08)');
                        glowGrad.addColorStop(0.4, 'rgba(0, 0, 0, 0.02)');
                        glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                  }

                  ctx.fillStyle = glowGrad;
                  ctx.fillRect(0, 0, w, h);

                  if (isDark) {
                        // Secondary warm-white inner glow for Dark Mode only
                        const innerGlow = ctx.createRadialGradient(mx, my, 0, mx, my, 100);
                        innerGlow.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
                        innerGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
                        ctx.fillStyle = innerGlow;
                        ctx.fillRect(0, 0, w, h);
                  }

                  // ── 2. Update & draw particles ──
                  const pts = particles.current;
                  for (let i = 0; i < pts.length; i++) {
                        const p = pts[i];

                        // Float with slight sine wave
                        p.x += p.vx + Math.sin(time + p.phase) * 0.1;
                        p.y += p.vy + Math.cos(time + p.phase * 1.3) * 0.08;

                        // Wrap edges
                        if (p.x < -10) p.x = w + 10;
                        if (p.x > w + 10) p.x = -10;
                        if (p.y < -10) p.y = h + 10;
                        if (p.y > h + 10) p.y = -10;

                        // Cursor proximity brightness
                        const dx = p.x - mx;
                        const dy = p.y - my;
                        const dist = Math.sqrt(dx * dx + dy * dy);

                        let targetBrightness = 0.4; // Higher base brightness (was 0.25)
                        let targetRadius = p.baseRadius;

                        if (dist < CURSOR_ATTRACT_RADIUS) {
                              const intensity = 1 - dist / CURSOR_ATTRACT_RADIUS;
                              targetBrightness = 0.4 + intensity * 0.6;
                              targetRadius = p.baseRadius * (1 + intensity * 0.8);
                        }

                        // Smooth lerp
                        p.brightness += (targetBrightness - p.brightness) * 0.06;
                        p.radius += (targetRadius - p.radius) * 0.06;

                        // Draw particle
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

                        if (isDark) {
                              ctx.fillStyle = `rgba(255, 255, 255, ${p.brightness})`;
                              ctx.fill();

                              // Subtle glow around bright particles (Dark Mode only)
                              if (p.brightness > 0.5) {
                                    const pglow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4);
                                    pglow.addColorStop(0, `rgba(140, 120, 255, ${(p.brightness - 0.3) * 0.15})`);
                                    pglow.addColorStop(1, 'rgba(140, 120, 255, 0)');
                                    ctx.fillStyle = pglow;
                                    ctx.fillRect(p.x - p.radius * 4, p.y - p.radius * 4, p.radius * 8, p.radius * 8);
                              }
                        } else {
                              // Light Mode: Darker particles for better visibility
                              // #2A2A35 -> rgb(42, 42, 53)
                              ctx.fillStyle = `rgba(42, 42, 53, ${p.brightness * 0.9})`;
                              ctx.fill();
                        }
                  }

                  // ── 3. Neural connections (near cursor only) ──
                  ctx.lineWidth = 0.5;
                  for (let i = 0; i < pts.length; i++) {
                        const a = pts[i];
                        const dxA = a.x - mx;
                        const dyA = a.y - my;
                        const distA = Math.sqrt(dxA * dxA + dyA * dyA);
                        if (distA > CURSOR_ATTRACT_RADIUS * 1.5) continue;

                        for (let j = i + 1; j < pts.length; j++) {
                              const b = pts[j];
                              const ddx = a.x - b.x;
                              const ddy = a.y - b.y;
                              const d = Math.sqrt(ddx * ddx + ddy * ddy);

                              if (d < CONNECTION_DIST) {
                                    const dxB = b.x - mx;
                                    const dyB = b.y - my;
                                    const distB = Math.sqrt(dxB * dxB + dyB * dyB);

                                    const proximity = Math.min(distA, distB);
                                    const cursorFade = proximity < CURSOR_ATTRACT_RADIUS * 1.5
                                          ? 1 - proximity / (CURSOR_ATTRACT_RADIUS * 1.5)
                                          : 0;

                                    const lineFade = 1 - d / CONNECTION_DIST;
                                    const alpha = lineFade * cursorFade * 0.25;

                                    if (alpha > 0.005) {
                                          ctx.beginPath();
                                          ctx.moveTo(a.x, a.y);
                                          ctx.lineTo(b.x, b.y);
                                          if (isDark) {
                                                ctx.strokeStyle = `rgba(140, 120, 255, ${alpha})`;
                                          } else {
                                                // Light Mode: Darker connections
                                                ctx.strokeStyle = `rgba(42, 42, 53, ${alpha * 0.7})`;
                                          }
                                          ctx.stroke();
                                    }
                              }
                        }
                  }

                  // ── 4. Update keyword hover states ──
                  updateKeywords();

                  animFrame.current = requestAnimationFrame(draw);
            };
            animFrame.current = requestAnimationFrame(draw);

            return () => {
                  window.removeEventListener('resize', resize);
                  window.removeEventListener('mousemove', handleMouse);
                  document.removeEventListener('visibilitychange', handleVisibility);
                  observer.disconnect();
                  cancelAnimationFrame(animFrame.current);
            };
      }, [containerRef, initParticles, isDark]);

      // ── Keyword positions (randomised once) ──
      const keywordPositions = useRef(
            KEYWORDS.map(() => ({
                  x: 5 + Math.random() * 85,          // % from left
                  y: 10 + Math.random() * 80,         // % from top
                  drift: Math.random() * 360,         // animation offset in degrees
            }))
      );

      return (
            <>
                  {/* Canvas layer: particles + glow + connections */}
                  <canvas
                        ref={canvasRef}
                        className="absolute inset-0 pointer-events-none z-[1]"
                  />

                  {/* Keyword overlay */}
                  <div
                        ref={keywordsRef}
                        className="absolute inset-0 pointer-events-none z-[2] overflow-hidden"
                  >
                        {KEYWORDS.map((kw, i) => {
                              const pos = keywordPositions.current[i];
                              return (
                                    <span
                                          key={kw}
                                          data-ox="0"
                                          data-oy="0"
                                          className={`absolute text-[11px] sm:text-xs select-none transition-all duration-300 ease-out
                                                ${isDark ? 'text-white/20' : 'text-slate-900/30'}`}
                                          style={{
                                                left: `${pos.x}%`,
                                                top: `${pos.y}%`,
                                                filter: 'blur(0.5px)',
                                                animation: `aiKeywordFloat ${10 + i * 1.5}s ease-in-out infinite`,
                                                animationDelay: `${i * -1.2}s`,
                                                fontFamily: 'Inter, system-ui, sans-serif',
                                                letterSpacing: '0.05em',
                                          }}
                                    >
                                          {kw}
                                    </span>
                              );
                        })}
                  </div>

                  {/* Keyframe for floating keywords */}
                  <style>{`
        @keyframes aiKeywordFloat {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          25% { transform: translateY(-8px) translateX(4px); }
          50% { transform: translateY(-3px) translateX(-5px); }
          75% { transform: translateY(6px) translateX(3px); }
        }
      `}</style>
            </>
      );
}
