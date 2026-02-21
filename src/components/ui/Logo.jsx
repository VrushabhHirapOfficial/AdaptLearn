import { Link } from 'react-router-dom';
import appLogo from '../../assets/adaptlearn_logo.png';
import { useTheme } from '../../context/ThemeContext';

export default function Logo({ size = 'md', to = '/', iconOnly = false, variant = 'auto' }) {
      const { theme } = useTheme();

      const sizes = {
            sm: { icon: 24, text: 'text-lg' },
            md: { icon: 30, text: 'text-2xl' },
            lg: { icon: 40, text: 'text-3xl' },
      };

      const s = sizes[size] || sizes.md;

      const isLightVariant = variant === 'light' || (variant === 'auto' && theme === 'light');

      // Light Theme Image Logo
      if (isLightVariant) {
            return (
                  <Link to={to} className="inline-flex items-center">
                        <img
                              src={appLogo}
                              alt="AdaptLearn"
                              className="shrink-0 object-contain"
                              style={{ height: s.icon * 2, width: 'auto' }}
                        />
                        {!iconOnly && (
                              <span className={`${s.text} font-bold tracking-tight text-[#1E1E24] -ml-4`}>
                                    Adapt<span className="text-[#6B6B75]">Learn</span>
                              </span>
                        )}
                  </Link>
            );
      }

      // Dark Theme Image Logo (Default)
      return (
            <Link to={to} className="inline-flex items-center">
                  <img
                        src={appLogo}
                        alt="AdaptLearn"
                        className="shrink-0 object-contain"
                        style={{ height: s.icon * 2, width: 'auto' }}
                  />
                  {!iconOnly && (
                        <span className={`${s.text} font-bold tracking-tight text-white -ml-4`}>
                              Adapt<span className="text-white/70">Learn</span>
                        </span>
                  )}
            </Link>
      );
}
