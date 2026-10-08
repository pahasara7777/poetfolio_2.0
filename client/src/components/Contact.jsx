import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { sendMessage } from '../lib/api.js';
import { Icon, Reveal } from './ui.jsx';

const EMPTY = { name: '', email: '', subject: '', body: '', website: '' };

export default function Contact({ profile }) {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState({ status: 'idle', error: '', fields: {} });
  const [copied, setCopied] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setState({ status: 'sending', error: '', fields: {} });
    try {
      await sendMessage(form);
      setState({ status: 'sent', error: '', fields: {} });
      setForm(EMPTY);
    } catch (err) {
      const offline = !err.status || err.status >= 500 || err.status === 404;
      setState({
        status: 'error',
        error: offline ? `The message service is offline right now — email me directly at ${profile.email}.` : err.message,
        fields: err.fields || {},
      });
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked */ }
  }

  return (
    <section className="section contact" id="contact">
      <div className="container contact-grid">
        <div className="contact-intro">
          <Reveal><p className="eyebrow"><span className="eyebrow-num">06</span>Contact</p></Reveal>
          <Reveal delay={0.05}>
            <h2 className="contact-title">Let's build <em className="serif">something</em> together.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="section-lede">
              I'm looking for a full-stack internship or junior role. Got a project, a role, or just a question? My inbox is open.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="contact-email">
              <a href={`mailto:${profile.email}`} className="contact-email-link">{profile.email}</a>
              <button className="icon-btn" onClick={copyEmail} aria-label="Copy email address">
                {copied ? <Icon.check width={18} /> : <Icon.copy width={18} />}
              </button>
            </div>
            <ul className="contact-links">
              <li><a href={`tel:${profile.phone?.replace(/\s/g, '')}`}>{profile.phone}</a></li>
              <li><a href={profile.linkedin} target="_blank" rel="noreferrer"><Icon.linkedin width={16} /> LinkedIn</a></li>
              <li><a href={profile.github} target="_blank" rel="noreferrer"><Icon.github width={16} /> GitHub</a></li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <form className="form" onSubmit={submit} noValidate>
            <AnimatePresence mode="wait">
              {state.status === 'sent' ? (
                <motion.div key="ok" className="form-success" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
                  <span className="form-success-icon"><Icon.check width={28} /></span>
                  <h3>Message sent</h3>
                  <p className="muted">Thanks for reaching out — I'll get back to you soon.</p>
                  <button type="button" className="btn btn--ghost btn--small" onClick={() => setState({ status: 'idle', error: '', fields: {} })}>
                    Send another
                  </button>
                </motion.div>
              ) : (
                <motion.div key="form" className="form-fields" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="form-row">
                    <Field label="Your name" error={state.fields.name}>
                      <input value={form.name} onChange={set('name')} autoComplete="name" required />
                    </Field>
                    <Field label="Email" error={state.fields.email}>
                      <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
                    </Field>
                  </div>
                  <Field label="Subject (optional)">
                    <input value={form.subject} onChange={set('subject')} />
                  </Field>
                  <Field label="Message" error={state.fields.body}>
                    <textarea rows={5} value={form.body} onChange={set('body')} required />
                  </Field>
                  {/* honeypot — hidden from humans */}
                  <input className="hp" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} aria-hidden="true" />
                  {state.status === 'error' && <p className="form-error" role="alert">{state.error}</p>}
                  <button className="btn btn--accent btn--block" disabled={state.status === 'sending'}>
                    {state.status === 'sending' ? 'Sending…' : <>Send message <Icon.arrow width={18} /></>}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Field({ label, error, children }) {
  return (
    <label className={`field ${error ? 'field--error' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {error && <span className="field-msg">{error}</span>}
    </label>
  );
}
