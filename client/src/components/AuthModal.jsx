import { useState } from 'react';
import { ArrowRight, Sparkles, Wand2 } from 'lucide-react';
import Modal from './Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AuthModal() {
  const { authModal, setAuthModal, login, register, demo } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', handle: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isRegister = authModal === 'register';
  if (!authModal) return null;

  const switchMode = (mode) => { setError(''); setAuthModal(mode); };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      if (isRegister) {
        await register(form);
        toast('Welcome to Lumen. Your corner of the web is ready!', 'success');
      } else {
        await login({ email: form.email, password: form.password });
        toast('Good to see you again.', 'success');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const tryDemo = async () => {
    setBusy(true); setError('');
    try {
      await demo();
      toast('Signed in as Ava Nova — explore away!', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={() => setAuthModal(null)} maxWidth="max-w-md" label="Account">
      <div className="p-7 sm:p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet to-coral flex items-center justify-center shadow-lg shadow-violet/30">
            <Sparkles className="w-5 h-5 text-white" />
          </span>
          <div>
            <p className="font-serif text-2xl leading-none text-white">Lumen</p>
            <p className="text-[11px] text-zinc-400 tracking-wide">Where ideas spark</p>
          </div>
        </div>

        <h2 className="font-serif text-3xl text-white mb-1">{isRegister ? 'Make your mark' : 'Welcome back'}</h2>
        <p className="text-sm text-zinc-400 mb-6">
          {isRegister ? 'Join a community that remixes ideas instead of scrolling past them.' : 'Sign in to spark, remix, and save.'}
        </p>

        <form onSubmit={submit} className="space-y-3.5">
          {isRegister && (
            <>
              <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Ada Lovelace" required />
              <Field label="Handle" value={form.handle} onChange={(v) => setForm({ ...form, handle: v })} placeholder="adalovelace" hint="Your @name in the community" />
            </>
          )}
          <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="you@example.com" required />
          <Field label="Password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} placeholder={isRegister ? 'At least 6 characters' : '••••••••'} required />

          {error && <p className="text-xs text-coral bg-coral/10 border border-coral/20 rounded-xl px-3 py-2">{error}</p>}

          <button
            disabled={busy}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-violet to-coral font-semibold text-white flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 transition shadow-lg shadow-violet/20"
          >
            {busy ? 'One moment…' : isRegister ? 'Create account' : 'Sign in'}
            {!busy && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5 text-[11px] uppercase tracking-widest text-zinc-500">
          <span className="h-px bg-white/10 flex-1" /> or <span className="h-px bg-white/10 flex-1" />
        </div>

        <button
          onClick={tryDemo}
          disabled={busy}
          className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-zinc-100 flex items-center justify-center gap-2 transition"
        >
          <Wand2 className="w-4 h-4 text-mint" /> Try the demo account instantly
        </button>

        <p className="text-center text-xs text-zinc-400 mt-6">
          {isRegister ? 'Already have an account?' : 'New to Lumen?'}{' '}
          <button onClick={() => switchMode(isRegister ? 'login' : 'register')} className="text-violet hover:underline font-medium">
            {isRegister ? 'Sign in' : 'Create one'}
          </button>
        </p>
      </div>
    </Modal>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder, required, hint }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-zinc-300 mb-1.5">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl bg-black/30 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet/70 focus:ring-2 focus:ring-violet/15 transition"
      />
      {hint && <span className="block text-[11px] text-zinc-500 mt-1">{hint}</span>}
    </label>
  );
}
