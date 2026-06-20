import React from 'react';

function statusClass(status) {
  switch (status) {
    case 'Completed':
      return 'status-completed';
    case 'In Progress':
      return 'status-in-progress';
    default:
      return 'status-pending';
  }
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function TaskCard({ task, onComplete, onDelete, busy }) {
  const isCompleted = task.status === 'Completed';

  return (
    <article className={`task-card ${isCompleted ? 'task-card--completed' : ''}`}>
      <span className={`task-card__status ${statusClass(task.status)}`}>{task.status}</span>
      <h3 className="task-card__title">{task.title}</h3>
      <p className="task-card__desc">{task.description}</p>
      <p className="task-card__date">Logged {formatDate(task.created_at)}</p>
      <div className="task-card__actions">
        {!isCompleted && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onComplete(task.id)}
            disabled={busy}
          >
            Mark complete
          </button>
        )}
        <button
          className="btn btn-danger btn-sm"
          onClick={() => onDelete(task.id)}
          disabled={busy}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
