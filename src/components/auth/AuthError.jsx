import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, XCircle } from 'lucide-react';

export function AuthError({ message, code }) {
    if (!message) return null;

    return (
        <AnimatePresence mode="wait">
            <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    x: [0, -4, 4, -4, 4, 0] // Subtle shake effect
                }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                    duration: 0.3,
                    x: { duration: 0.4, ease: "easeInOut" }
                }}
                className="flex items-start gap-3 p-4 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive shadow-sm"
            >
                <div className="mt-0.5">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                </div>
                <div className="flex-1 space-y-1">
                    <p className="text-sm font-semibold leading-tight capitalize">
                        {code ? code.split('/')[1].replace(/-/g, ' ') : 'Authentication Error'}
                    </p>
                    <p className="text-xs opacity-90 leading-relaxed font-medium">
                        {message}
                    </p>
                </div>
                <button
                    onClick={() => { }} // Could add Clear callback here
                    className="mt-0.5 text-destructive/60 hover:text-destructive transition-colors"
                >
                    <XCircle className="w-4 h-4" />
                </button>
            </motion.div>
        </AnimatePresence>
    );
}
