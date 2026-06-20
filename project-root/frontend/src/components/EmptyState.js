import React from 'react';
import { Link } from 'react-router-dom';

export default function EmptyState({ hasFilters, onClearFilters }) {
  if (hasFilters) {
    return (
      <div className="empty-state">
        <p className="empty-state__mark">∅</p>
        <p>No tasks match these filters.</p>
        <button className="btn btn-ghost" onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <p className="empty-state__mark">∅</p>
      <p>The ledger is empty. Log your first task to get started.</p>
      <Link to="/add" className="btn btn-primary">
        + Add a task
      </Link>
    </div>
  );
}
