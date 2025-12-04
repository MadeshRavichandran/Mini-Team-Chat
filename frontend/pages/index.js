import { useState, useContext } from 'react';
import axios from 'axios';
import { UserContext } from './_app';
import { useRouter } from 'next/router';

export default function Home() {
  const { user, setUser } = useContext(UserContext);
  const router = useRouter();
  const [mode, setMode] = useState('login'); // or signup
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const api = process.env.NEXT_PUBLIC_API_URL;

  if (user) {
    if (typeof window !== 'undefined') router.push('/channels');
    return <div>Redirecting...</div>;
  }

  async function submit(e) {
    e.preventDefault();
    try {
      const url = `${api}/auth/${mode}`;
      const payload = mode === 'signup' ? { name: form.name, email: form.email, password: form.password } : { email: form.email, password: form.password };
      const res = await axios.post(url, payload, { withCredentials: true });
      setUser(res.data.user);
      router.push('/channels');
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  }

  return (
    <div className="center">
      <div className="card">
        <h2>Mini Team Chat</h2>
        <div style={{ marginBottom: 8 }}>
          <button onClick={() => setMode('login')} className={mode === 'login' ? 'active' : ''}>Login</button>
          <button onClick={() => setMode('signup')} className={mode === 'signup' ? 'active' : ''}>Signup</button>
        </div>
        <form onSubmit={submit}>
          {mode === 'signup' && <input placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />}
          <input placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} type="email" required />
          <input placeholder="Password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} type="password" required />
          <button type="submit">{mode === 'login' ? 'Login' : 'Sign up'}</button>
        </form>
      </div>
    </div>
  );
}
