import { useState } from 'react';
import { login } from '../lib/api';
import { useNavigate } from 'react-router-dom';

export function Login() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const navigate = useNavigate();

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		setError(null);
		try {
			await login(email, password);
			navigate('/dashboard/home');
		} catch (e: any) {
			setError(e?.response?.data?.message || 'Login failed');
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-gray-100">
			<div className="card max-w-md w-full p-6 space-y-4">
				<h1 className="text-xl font-semibold">Admin Login</h1>
				<form onSubmit={submit} className="space-y-3">
					<label className="label">Email</label>
					<input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
					<label className="label">Password</label>
					<input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
					<button className="btn btn-primary w-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
				</form>
				{error && <p className="text-sm text-red-600">{error}</p>}
			</div>
		</div>
	);
}