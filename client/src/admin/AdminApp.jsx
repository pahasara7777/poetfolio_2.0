import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { admin } from '../lib/api.js';

const TOKEN_KEY = 'portfolio_admin_token';
const readToken = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; } };
const writeToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } };

export default function AdminApp() {
  const [token, setToken] = useState(readToken);
  const [tab, setTab] = useState('overview');

  const logout = useCallback(() => { writeToken(''); setToken(''); }, []);

  if (!token) return <Login onLogin={(t) => { writeToken(t); setToken(t); }} />;

  const tabs = [['overview', 'Overview'], ['messages', 'Messages'], ['projects', 'Projects'], ['profile', 'Profile']];
  const props = { token, onAuthError: logout };

  return (
    <div className="admin">
      <header className="admin-top">
        <div className="container admin-top-inner">
          <Link to="/" className="brand"><span className="brand-mark">p.</span><span className="brand-name">Admin</span></Link>
          <nav className="admin-tabs">
            {tabs.map(([k, l]) => (
              <button key={k} className={tab === k ? 'is-active' : ''} onClick={() => setTab(k)}>{l}</button>
            ))}
          </nav>
          <button className="btn btn--ghost btn--small" onClick={logout}>Sign out</button>
        </div>
      </header>
      <main className="container admin-main">
        {tab === 'overview' && <Overview {...props} go={setTab} />}
        {tab === 'messages' && <Messages {...props} />}
        {tab === 'projects' && <Projects {...props} />}
        {tab === 'profile' && <ProfileEditor {...props} />}
      </main>
    </div>
  );
}

function useLoad(fn, token, onAuthError) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try { setData(await fn(token)); setError(''); }
    catch (e) { if (e.status === 401) onAuthError(); else setError(e.message); }
  }, [fn, token, onAuthError]);
  useEffect(() => { load(); }, [load]);
  return { data, error, reload: load };
}

function Login({ onLogin }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    try { const { token } = await admin.login(pw); onLogin(token); }
    catch (e2) { setErr(e2.status ? e2.message : 'Cannot reach the API. Is the server running?'); }
    finally { setBusy(false); }
  }
  return (
    <div className="admin admin-login">
      <form className="admin-login-card" onSubmit={submit}>
        <span className="brand-mark">p.</span>
        <h1>Admin sign in</h1>
        <p className="muted">Manage projects, profile content and messages.</p>
        <label className="field">
          <span className="field-label">Password</span>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus autoComplete="current-password" />
        </label>
        {err && <p className="form-error">{err}</p>}
        <button className="btn btn--accent btn--block" disabled={busy || !pw}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="muted" style={{ fontSize: 14, textAlign: 'center' }}>← Back to site</Link>
      </form>
    </div>
  );
}

function Overview({ token, onAuthError, go }) {
  const { data, error } = useLoad(admin.stats, token, onAuthError);
  return (
    <>
      <div className="admin-h"><h2>Overview</h2></div>
      {error && <p className="form-error">{error}</p>}
      <div className="admin-cards">
        <button className="admin-card" style={{ textAlign: 'left' }} onClick={() => go('messages')}>
          <span className="muted">Unread messages</span><b>{data?.unread ?? '—'}</b>
        </button>
        <div className="admin-card"><span className="muted">Total messages</span><b>{data?.messages ?? '—'}</b></div>
        <button className="admin-card" style={{ textAlign: 'left' }} onClick={() => go('projects')}>
          <span className="muted">Projects</span><b>{data?.projects ?? '—'}</b>
        </button>
      </div>
    </>
  );
}

function Messages({ token, onAuthError }) {
  const { data, error, reload } = useLoad(admin.messages, token, onAuthError);
  const act = async (fn) => { try { await fn(); reload(); } catch (e) { alertError(e); } };
  return (
    <>
      <div className="admin-h"><h2>Messages</h2><button className="btn btn--ghost btn--small" onClick={reload}>Refresh</button></div>
      {error && <p className="form-error">{error}</p>}
      {data?.length === 0 && <p className="muted">No messages yet.</p>}
      <div className="admin-list">
        {data?.map((m) => (
          <article key={m._id} className={`admin-row ${m.read ? '' : 'admin-row--unread'}`}>
            <div style={{ minWidth: 0 }}>
              <h3>{m.subject || '(no subject)'}</h3>
              <p><a href={`mailto:${m.email}`} style={{ color: 'var(--text)' }}>{m.name} · {m.email}</a> · {new Date(m.createdAt).toLocaleString()}</p>
              <p style={{ marginTop: 8 }}>{m.body}</p>
            </div>
            <div className="admin-row-actions">
              <a className="btn btn--accent btn--small" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject || 'Your message')}`}>Reply</a>
              <button className="btn btn--ghost btn--small" onClick={() => act(() => admin.markMessage(token, m._id, !m.read))}>
                Mark {m.read ? 'unread' : 'read'}
              </button>
              <button className="btn btn--ghost btn--small btn--danger" onClick={() => confirm('Delete this message?') && act(() => admin.deleteMessage(token, m._id))}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

const BLANK = { title: '', subtitle: '', kind: 'Personal', categories: '', summary: '', highlights: '', tech: '', github: '', live: '', image: '', featured: false, order: 0, isPrivate: false, company: '' };
const toForm = (p) => ({ ...BLANK, ...p, categories: (p.categories || []).join(', '), tech: (p.tech || []).join(', '), highlights: (p.highlights || []).join('\n') });
const fromForm = (f) => ({
  ...f,
  order: Number(f.order) || 0,
  categories: f.categories.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
  tech: f.tech.split(',').map((s) => s.trim()).filter(Boolean),
  highlights: f.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
});

function Projects({ token, onAuthError }) {
  const { data, error, reload } = useLoad(admin.projects, token, onAuthError);
  const [editing, setEditing] = useState(null); // null | 'new' | project
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);

  const start = (p) => { setEditing(p || 'new'); setForm(p ? toForm(p) : BLANK); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = fromForm(form);
      delete body._id; delete body.createdAt; delete body.updatedAt; delete body.__v;
      if (editing === 'new') await admin.createProject(token, body);
      else await admin.updateProject(token, editing._id, body);
      setEditing(null); reload();
    } catch (e2) { alertError(e2); } finally { setSaving(false); }
  }

  return (
    <>
      <div className="admin-h">
        <h2>Projects</h2>
        {!editing && <button className="btn btn--accent btn--small" onClick={() => start(null)}>+ New project</button>}
      </div>
      {error && <p className="form-error">{error}</p>}

      {editing && (
        <form className="admin-form" onSubmit={save}>
          <Field label="Title"><input value={form.title} onChange={set('title')} required /></Field>
          <Field label="Subtitle"><input value={form.subtitle} onChange={set('subtitle')} /></Field>
          <Field label="Type">
            <select value={form.kind} onChange={set('kind')}>
              {['Personal', 'Final Year', 'Academic', 'Client', 'Work', 'Team'].map((k) => <option key={k}>{k}</option>)}
            </select>
          </Field>
          <Field label="Filters (web, mobile, ai, backend)"><input value={form.categories} onChange={set('categories')} /></Field>
          <Field label="Summary" full><textarea rows={3} value={form.summary} onChange={set('summary')} required /></Field>
          <Field label="Highlights (one per line)" full><textarea rows={4} value={form.highlights} onChange={set('highlights')} /></Field>
          <Field label="Tech (comma separated)" full><input value={form.tech} onChange={set('tech')} /></Field>
          <Field label="GitHub URL"><input value={form.github} onChange={set('github')} /></Field>
          <Field label="Live demo URL"><input value={form.live} onChange={set('live')} /></Field>
          <Field label="Cover image URL (optional)"><input value={form.image} onChange={set('image')} /></Field>
          <Field label="Order (lower shows first)"><input type="number" value={form.order} onChange={set('order')} /></Field>
          <Field label="Company (for Work projects, e.g. Raxwo)"><input value={form.company} onChange={set('company')} /></Field>
          <label className="admin-check"><input type="checkbox" checked={form.isPrivate} onChange={set('isPrivate')} /> Private code (no public repo)</label>
          <label className="admin-check full"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Featured (shown large at the top)</label>
          <div className="full" style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn--accent btn--small" disabled={saving}>{saving ? 'Saving…' : 'Save project'}</button>
            <button type="button" className="btn btn--ghost btn--small" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {data?.map((p) => (
          <article key={p._id} className="admin-row">
            <div style={{ minWidth: 0 }}>
              <h3>{p.order}. {p.title} {p.featured && <span className="tag" style={{ marginLeft: 6 }}>Featured</span>}</h3>
              <p>{p.subtitle} · {p.tech?.join(', ')}</p>
            </div>
            <div className="admin-row-actions">
              <button className="btn btn--ghost btn--small" onClick={() => start(p)}>Edit</button>
              <button className="btn btn--ghost btn--small btn--danger" onClick={async () => {
                if (!confirm(`Delete "${p.title}"?`)) return;
                try { await admin.deleteProject(token, p._id); reload(); } catch (e) { alertError(e); }
              }}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function ProfileEditor({ token, onAuthError }) {
  const { data, error } = useLoad(admin.profile, token, onAuthError);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  useEffect(() => { if (data) setText(JSON.stringify(data, null, 2)); }, [data]);

  async function save() {
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { setStatus(`Invalid JSON: ${e.message}`); return; }
    try { await admin.saveProfile(token, parsed); setStatus('Saved ✓ — refresh the site to see changes.'); }
    catch (e) { setStatus(e.message); }
  }

  return (
    <>
      <div className="admin-h">
        <h2>Profile content</h2>
        <button className="btn btn--accent btn--small" onClick={save}>Save</button>
      </div>
      <p className="admin-note">
        Edit your bio, stats, journey (timeline), skills and services. Keep the same structure — text in quotes, items separated by commas.
      </p>
      {error && <p className="form-error">{error}</p>}
      {status && <p className="admin-note" role="status">{status}</p>}
      <label className="field">
        <textarea className="admin-json" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </label>
    </>
  );
}

function Field({ label, full, children }) {
  return (
    <label className={`field ${full ? 'full' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

function alertError(e) { window.alert(e.message || 'Something went wrong'); }
