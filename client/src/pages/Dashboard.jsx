import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const empty = { title: '', description: '', priority: 'medium', status: 'todo', dueDate: '' };
const STATUS = { todo: 'To do', 'in-progress': 'In progress', done: 'Done' };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, inProgress: 0, done: 0, overdue: 0 });
  const [filters, setFilters] = useState({ status: '', priority: '', q: '' });
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
      const [t, s] = await Promise.all([api(`/tasks?${qs}`), api('/tasks/stats')]);
      setTasks(t.tasks);
      setStats(s);
    } catch (e) {
      setError(e.message);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const run = async (fn) => {
    setError('');
    try { await fn(); await load(); } catch (e) { setError(e.message); }
  };

  const save = (e) => {
    e.preventDefault();
    run(async () => {
      const body = { ...form, dueDate: form.dueDate || null };
      await api(editId ? `/tasks/${editId}` : '/tasks', { method: editId ? 'PUT' : 'POST', body });
      setForm(empty);
      setEditId(null);
    });
  };

  const edit = (t) => {
    setEditId(t._id);
    setForm({ title: t.title, description: t.description, priority: t.priority, status: t.status, dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const setStatus = (t, status) => run(() => api(`/tasks/${t._id}`, { method: 'PUT', body: { status } }));
  const remove = (t) => confirm(`Delete "${t.title}"?`) && run(() => api(`/tasks/${t._id}`, { method: 'DELETE' }));
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const isOverdue = (t) => t.dueDate && t.status !== 'done' && new Date(t.dueDate) < new Date();

  return (
    <div className="wrap">
      <header className="top">
        <h1 className="brand">TaskFlow</h1>
        <div className="row">
          <span className="muted">{user.name}</span>
          <button onClick={logout}>Log out</button>
        </div>
      </header>

      <section className="stats">
        <div><b>{stats.total}</b> tasks</div>
        <div><b>{stats.inProgress}</b> in progress</div>
        <div><b>{stats.done}</b> done</div>
        <div className={stats.overdue ? 'late' : ''}><b>{stats.overdue}</b> overdue</div>
      </section>

      <form onSubmit={save} className="card stack">
        <h2>{editId ? 'Edit task' : 'Add a task'}</h2>
        <input placeholder="What needs doing?" value={form.title} onChange={f('title')} required maxLength={120} />
        <textarea placeholder="Notes (optional)" rows={2} value={form.description} onChange={f('description')} maxLength={1000} />
        <div className="row wrapRow">
          <label>Status
            <select value={form.status} onChange={f('status')}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
          <label>Priority
            <select value={form.priority} onChange={f('priority')}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
          </label>
          <label>Due date<input type="date" value={form.dueDate} onChange={f('dueDate')} /></label>
        </div>
        <div className="row">
          <button className="primary">{editId ? 'Save changes' : 'Add task'}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }}>Cancel</button>}
        </div>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="row wrapRow filters">
        <input type="search" placeholder="Search tasks" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">Any status</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">Any priority</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
      </div>

      <ul className="list">
        {tasks.length === 0 && <li className="muted empty">No tasks match. Add one above to get started.</li>}
        {tasks.map((t) => (
          <li key={t._id} className={`task p-${t.priority} ${t.status === 'done' ? 'is-done' : ''}`}>
            <div className="grow">
              <strong>{t.title}</strong>
              {t.description && <p className="muted">{t.description}</p>}
              <small className={isOverdue(t) ? 'late' : 'muted'}>
                {t.priority} priority{t.dueDate ? ` · due ${new Date(t.dueDate).toLocaleDateString()}` : ''}{isOverdue(t) ? ' (overdue)' : ''}
              </small>
            </div>
            <select value={t.status} onChange={(e) => setStatus(t, e.target.value)} aria-label="Change status">
              {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button onClick={() => edit(t)}>Edit</button>
            <button className="danger" onClick={() => remove(t)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
