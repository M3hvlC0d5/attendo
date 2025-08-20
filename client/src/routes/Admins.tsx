import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { api, me } from '../lib/api';
import { useNavigate } from 'react-router-dom';

type Admin = { id: string; email: string; role: 'ADMIN' | 'SUPERADMIN' };

export function Admins() {
	const [user, setUser] = useState<Admin | null>(null);
	const [admins, setAdmins] = useState<Admin[]>([]);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [role, setRole] = useState<'ADMIN' | 'SUPERADMIN'>('ADMIN');
	const navigate = useNavigate();

	useEffect(() => {
		me().then((u) => { setUser(u as any); if ((u as any).role !== 'SUPERADMIN') navigate('/dashboard/home'); }).catch(() => navigate('/dashboard'));
		api.get('/admins').then((r) => setAdmins(r.data));
	}, [navigate]);

	async function createAdmin(e: React.FormEvent) {
		e.preventDefault();
		const { data } = await api.post('/admins', { email, password, role });
		setAdmins((prev) => [data, ...prev]);
		setEmail(''); setPassword(''); setRole('ADMIN');
	}

	async function remove(id: string) {
		await api.delete(`/admins/${id}`);
		setAdmins((prev) => prev.filter((a) => a.id !== id));
	}

	return (
		<Layout>
			<div className="flex items-center justify-between mb-4">
				<h1 className="text-xl font-semibold">Admins</h1>
			</div>
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<div className="card p-4">
					<h2 className="font-medium mb-2">Create Admin</h2>
					<form onSubmit={createAdmin} className="space-y-2">
						<input className="input" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
						<input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
						<select className="input" value={role} onChange={(e) => setRole(e.target.value as any)}>
							<option value="ADMIN">ADMIN</option>
							<option value="SUPERADMIN">SUPERADMIN</option>
						</select>
						<button className="btn btn-primary w-full">Create</button>
					</form>
				</div>
				<div className="md:col-span-2 card p-4">
					<h2 className="font-medium mb-2">Admin List</h2>
					<table className="table">
						<thead>
							<tr>
								<th className="th">Email</th>
								<th className="th">Role</th>
								<th className="th w-24"></th>
							</tr>
						</thead>
						<tbody>
							{admins.map((a) => (
								<tr key={a.id}>
									<td className="td">{a.email}</td>
									<td className="td">{a.role}</td>
									<td className="td text-right"><button className="btn btn-outline" onClick={() => remove(a.id)}>Delete</button></td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		</Layout>
	);
}