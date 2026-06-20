import React, { useCallback, useEffect, useState } from 'react';
import { taskService } from '../services/api';
import TaskCard from '../components/TaskCard';
import StatStrip from '../components/StatStrip';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';

const STATUS_FILTERS = ['All', 'Pending', 'In Progress', 'Completed'];
const PAGE_SIZE = 9;

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        sortBy,
        order,
        page,
        limit: PAGE_SIZE,
      };
      if (statusFilter !== 'All') params.status = statusFilter;
      if (search.trim()) params.search = search.trim();

      const [taskRes, statRes] = await Promise.all([
        taskService.getAll(params),
        taskService.stats(),
      ]);

      setTasks(taskRes.data);
      setPagination(taskRes.pagination);
      setStats(statRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, sortBy, order, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setPage(1);
  }, [statusFilter, search, sortBy, order]);

  const handleComplete = async (id) => {
    setBusyId(id);
    try {
      await taskService.update(id, { status: 'Completed' });
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    setBusyId(id);
    try {
      await taskService.remove(id);
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const clearFilters = () => {
    setStatusFilter('All');
    setSearch('');
  };

  const hasActiveFilters = statusFilter !== 'All' || search.trim().length > 0;

  return (
    <>
      <div className="page-head">
        <div>
          <p className="page-head__eyebrow">Today's ledger</p>
          <h1>All tasks</h1>
          <p className="sub">Every task you've logged, filed by status and date.</p>
        </div>
      </div>

      <StatStrip stats={stats} />

      {error && <div className="banner banner-error">{error}</div>}

      <div className="toolbar">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            className={`filter-pill ${statusFilter === s ? 'active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {s}
          </button>
        ))}

        <input
          type="text"
          className="search-input"
          placeholder="Search tasks…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search tasks"
        />

        <select
          className="select-field"
          value={`${sortBy}:${order}`}
          onChange={(e) => {
            const [field, ord] = e.target.value.split(':');
            setSortBy(field);
            setOrder(ord);
          }}
          aria-label="Sort tasks"
        >
          <option value="created_at:desc">Newest first</option>
          <option value="created_at:asc">Oldest first</option>
          <option value="title:asc">Title A–Z</option>
          <option value="title:desc">Title Z–A</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : tasks.length === 0 ? (
        <EmptyState hasFilters={hasActiveFilters} onClearFilters={clearFilters} />
      ) : (
        <>
          <div className="task-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onComplete={handleComplete}
                onDelete={handleDelete}
                busy={busyId === task.id}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-ghost btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Prev
              </button>
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
