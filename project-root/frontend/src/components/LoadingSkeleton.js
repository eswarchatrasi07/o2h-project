import React from 'react';

export default function LoadingSkeleton({ count = 6 }) {
  return (
    <div className="skeleton-grid" role="status" aria-label="Loading tasks">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton-card" key={i} />
      ))}
    </div>
  );
}
