import { cn } from '../../lib/utils';

export default function Skeleton({ className, ...props }) {
      return (
            <div
                  className={cn(
                        'animate-pulse rounded-xl bg-muted',
                        className
                  )}
                  {...props}
            />
      );
}

export function CardSkeleton() {
      return (
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                  <Skeleton className="h-32 w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-8 w-28 rounded-lg" />
            </div>
      );
}

export function TextSkeleton({ lines = 3 }) {
      return (
            <div className="space-y-3">
                  {Array.from({ length: lines }).map((_, i) => (
                        <Skeleton
                              key={i}
                              className="h-3"
                              style={{ width: `${85 - i * 15}%` }}
                        />
                  ))}
            </div>
      );
}
