import React from 'react';

export default function StatStrip({ stats }) {
  if (!stats) return null;

  return (
    <div className="stat-strip">
      <div className="stat-card">
        <p className="stat-card__label">Total tasks</p>
        <p className="stat-card__value">{stats.total}</p>
      </div>
      <div className="stat-card stat-card--pending">
        <p className="stat-card__label">Pending</p>
        <p className="stat-card__value">{stats.pending}</p>
      </div>
      <div className="stat-card stat-card--progress">
        <p className="stat-card__label">In progress</p>
        <p className="stat-card__value">{stats.inProgress}</p>
      </div>
      <div className="stat-card stat-card--completed">
        <p className="stat-card__label">Completed</p>
        <p className="stat-card__value">{stats.completed}</p>
      </div>
    </div>
  );
}
