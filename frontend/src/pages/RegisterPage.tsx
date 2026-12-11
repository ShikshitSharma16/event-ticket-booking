import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import { inputClass, primaryButton } from '../components/styles';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join EventHub and grab your tickets"
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-indigo-600">Log in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className={inputClass} placeholder="Full name" value={form.name} onChange={update('name')} required />
        <input className={inputClass} type="email" placeholder="Email" value={form.email} onChange={update('email')} required />
        <input className={inputClass} type="password" placeholder="Password (min 6 characters)" minLength={6} value={form.password} onChange={update('password')} required />
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <button className={`${primaryButton} w-full`} disabled={loading}>
          {loading ? 'Creating account…' : 'Register'}
        </button>
      </form>
    </AuthCard>
  );
}