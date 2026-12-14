import React from "react";

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="ns-card p-5 animate-pulse space-y-3"
      >
        <div className="h-3 w-20 rounded bg-[var(--border)]" />
        <div className="h-5 w-3/4 rounded bg-[var(--border)]" />
        <div className="h-3 w-full rounded bg-[var(--border)]" />
        <div className="h-3 w-2/3 rounded bg-[var(--border)]" />
      </div>
    ))}
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="ns-card p-10 text-center flex flex-col items-center justify-center max-w-lg mx-auto my-8">
    <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-display font-semibold text-[var(--text)] mb-1.5">{title}</h3>
    <p className="text-sm text-[var(--muted)] leading-relaxed mb-5">{description}</p>
    {action}
  </div>
);
