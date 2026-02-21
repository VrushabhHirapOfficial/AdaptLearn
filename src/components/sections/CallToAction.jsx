import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ScrollRevealText from '../interactive/ScrollRevealText';
import MagneticButton from '../interactive/MagneticButton';
import { useTheme } from '../../context/ThemeContext';

export default function CallToAction() {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <section className="relative py-32 overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full blur-[150px]
                    ${isDark ? 'bg-white/[0.03]' : 'bg-indigo-500/[0.05]'}`} />
            </div>

            <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                <div className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
                    <ScrollRevealText
                        text="Don't just watch courses."
                        className={`${isDark ? 'text-white' : 'text-gray-900'} block`}
                        tag="div"
                    />
                    <ScrollRevealText
                        text="Build mastery."
                        className={`${isDark ? 'text-white/40' : 'text-gray-500'} block mt-2`}
                        tag="div"
                    />
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    viewport={{ once: true }}
                    className="mt-12"
                >
                    <MagneticButton strength={0.4}>
                        <Link
                            to="/signup"
                            className={`group relative inline-flex items-center px-10 py-4 rounded-xl font-semibold text-base transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]
                                ${isDark ? 'bg-white text-black' : 'bg-gray-900 text-white'}`}
                        >
                            <span className="relative z-10">Start your adaptive journey</span>
                            <div className={`absolute inset-0 rounded-xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-300 -z-10
                                ${isDark ? 'bg-white' : 'bg-gray-900'}`} />
                        </Link>
                    </MagneticButton>
                </motion.div>
            </div>
        </section>
    );
}
