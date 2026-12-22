import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { AppProps } from './apps';

type State = 'todo' | 'doing' | 'done';
interface Task {
  id: number;
  title: string;
  state: State;
}

const STATE_LABEL: Record<State, string> = { todo: 'To do', doing: 'In progress', done: 'Done' };
export const DEFAULT_LATENCY = 300;

export function TasksApp({ bugs, opts, onBug }: AppProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(0);
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all');
  /** With the counter bug on, completions the counter failed to notice. */
  const [missed, setMissed] = useState(0);
  const nextId = useRef(1);
  const latency = opts.latency ?? DEFAULT_LATENCY;

  const add = (e: FormEvent) => {
    e.preventDefault();
    const blank = !title.trim();
    if (blank && !(bugs.has('whitespace') && title.length > 0)) {
      setError('Enter a task title.');
      return;
    }
    if (blank) onBug('whitespace');
    const saved = title;
    setError('');
    setTitle('');
    setSaving((n) => n + 1);
    // Stands in for a request to a server that answers after `latency` ms.
    setTimeout(() => {
      const make = (): Task => ({ id: nextId.current++, title: saved, state: 'todo' });
      const fresh = bugs.has('save-dup') ? [make(), make()] : [make()];
      if (fresh.length > 1) onBug('save-dup');
      setTasks((list) => [...list, ...fresh]);
      setSaving((n) => n - 1);
    }, latency);
  };

  const move = (id: number, to: State) => setTasks((list) => list.map((t) => (t.id === id ? { ...t, state: to } : t)));

  const complete = (id: number) => {
    move(id, 'done');
    if (bugs.has('counter-stale')) {
      onBug('counter-stale');
      setMissed((n) => n + 1);
    }
  };
  const reopen = (id: number) => {
    if (bugs.has('reopen')) onBug('reopen');
    move(id, bugs.has('reopen') ? 'doing' : 'todo');
  };
  const remove = (id: number) => {
    const last = tasks[tasks.length - 1];
    if (bugs.has('delete-wrong') && last.id !== id) {
      onBug('delete-wrong');
      id = last.id;
    }
    setTasks((list) => list.filter((t) => t.id !== id));
  };

  const leaky = bugs.has('filter-done') && filter === 'done' && tasks.some((t) => t.state === 'doing');
  useEffect(() => {
    if (leaky) onBug('filter-done');
  });

  const shown = tasks.filter((t) => {
    if (filter === 'open') return t.state !== 'done';
    if (filter === 'done') return t.state === 'done' || (bugs.has('filter-done') && t.state === 'doing');
    return true;
  });
  const open = tasks.filter((t) => t.state !== 'done').length + missed;

  return (
    <main className="app">
      <h1>Tasks</h1>
      <form className="add" noValidate onSubmit={add}>
        <label htmlFor="new-task">New task</label>
        <input id="new-task" className="input" value={title} autoComplete="off" onChange={(e) => setTitle(e.target.value)} />
        <button type="submit">Add</button>
      </form>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {saving > 0 && (
        <p role="status" className="muted">
          Saving…
        </p>
      )}

      <div className="bar">
        <p data-testid="open-count">
          {open} open {open === 1 ? 'task' : 'tasks'}
        </p>
        <label>
          Show{' '}
          <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="done">Done</option>
          </select>
        </label>
      </div>

      <ul className="tasks" aria-label="Tasks">
        {shown.map((t) => (
          <li key={t.id}>
            <span className="name">{t.title}</span>
            <span className={`state ${t.state}`} data-testid="state">
              {STATE_LABEL[t.state]}
            </span>
            {t.state === 'todo' && (
              <button type="button" onClick={() => move(t.id, 'doing')}>
                Start
              </button>
            )}
            {t.state === 'doing' && (
              <button type="button" onClick={() => complete(t.id)}>
                Complete
              </button>
            )}
            {t.state === 'done' && (
              <button type="button" onClick={() => reopen(t.id)}>
                Reopen
              </button>
            )}
            <button type="button" className="link" onClick={() => remove(t.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
