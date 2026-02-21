import { motion } from 'framer-motion';

export default function ProgressBar({ value = 0, label, size = 'md', gradient = false, className = '' }) {
      const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };
      const barBg = gradient
            ? 'bg-gradient-to-r from-primary to-blue-400'
            : 'bg-primary';

      return (
            <div className={className}>
                  {label && (
                        <div className="flex items-center justify-between mb-1.5">
                              <span className="text-xs font-medium text-muted-foreground">{label}</span>
                              <span className="text-xs font-bold text-foreground">{value}%</span>
                        </div>
                  )}
                  <div className={`w-full bg-secondary rounded-full overflow-hidden ${heights[size]}`}>
                        <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(value, 100)}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              className={`h-full rounded-full ${barBg}`}
                        />
                  </div>
            </div>
      );
}
