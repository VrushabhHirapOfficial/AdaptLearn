import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        const saved = localStorage.getItem('theme');
        return saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    });
    const overlayRef = useRef(null);

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    // Debounce reference to prevent rapid clicks
    const isTogglingRef = useRef(false);

    /**
     * Cinematic radial theme toggle.
     * @param {DOMRect} buttonRect - getBoundingClientRect() of the toggle button
     */
    const toggleThemeWithAnimation = useCallback((buttonRect) => {
        if (isTogglingRef.current) return;
        isTogglingRef.current = true;

        // Calculate origin point (center of the button)
        const x = buttonRect.left + buttonRect.width / 2;
        const y = buttonRect.top + buttonRect.height / 2;

        const nextTheme = theme === 'dark' ? 'light' : 'dark';

        // Background color for the overlay (the color it's transitioning TO)
        const overlayBg = nextTheme === 'dark'
            ? 'hsl(222, 30%, 6%)'   // deep navy
            : 'hsl(0, 0%, 94.5%)';  // #F1F1F1 - Matches global light bg

        // Create the overlay element
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            inset: 0;
            z-index: 99999;
            pointer-events: none;
            background: ${overlayBg};
            clip-path: circle(0px at ${x}px ${y}px);
            will-change: clip-path;
        `;
        document.body.appendChild(overlay);
        overlayRef.current = overlay;

        // Calculate max radius needed to cover entire viewport from click point
        const maxX = Math.max(x, window.innerWidth - x);
        const maxY = Math.max(y, window.innerHeight - y);
        const maxRadius = Math.sqrt(maxX * maxX + maxY * maxY) + 50;

        // Force reflow so the initial clip-path is applied
        overlay.getBoundingClientRect();

        // Animate the clip-path expansion
        const animation = overlay.animate(
            [
                { clipPath: `circle(0px at ${x}px ${y}px)` },
                { clipPath: `circle(${maxRadius}px at ${x}px ${y}px)` },
            ],
            {
                duration: 800, // Slightly slower for elegance
                easing: 'cubic-bezier(0.645, 0.045, 0.355, 1.000)', // Quaretic ease-in-out
                fill: 'forwards',
            }
        );

        // Apply the real theme at ~50% of animation to sync with overlay coverage
        setTimeout(() => {
            setTheme(nextTheme);
        }, 400);

        // Clean up overlay after animation ends and release lock
        animation.onfinish = () => {
            // Small buffer to ensure no visual snap before removing overlay
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
                overlayRef.current = null;
                isTogglingRef.current = false;
            }, 50);
        };
    }, [theme]);

    // Simple toggle (fallback, no animation)
    const toggleTheme = useCallback(() => {
        if (isTogglingRef.current) return;
        isTogglingRef.current = true;
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
        setTimeout(() => { isTogglingRef.current = false; }, 300);
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, toggleThemeWithAnimation }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within a ThemeProvider');
    return context;
};
