import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { me, logout } from '../lib/api';
import { Link, useNavigate } from 'react-router-dom';

export function Dashboard() {
	const [user, setUser] = useState<{ email: string; role: 'ADMIN' | 'SUPERADMIN' } | null>(null);
	const navigate = useNavigate();
	useEffect(() => {
		me().then(setUser).catch(() => navigate('/dashboard'));
	}, [navigate]);
	return (
		<Layout>
			<div className="flex items-center justify-between mb-4">
				<h1 className="text-xl font-semibold">Dashboard</h1>
				<div className="text-sm text-gray-600 flex items-center gap-3">
					{user && <span>{user.email} ({user.role})</span>}
					<button className="btn btn-outline" onClick={async () => { await logout(); navigate('/dashboard'); }}>Logout</button>
				</div>
			</div>
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<Link to="/dashboard/events" className="card p-4 hover:shadow-md">
					<h2 className="font-medium mb-1">Manage Events</h2>
					<p className="text-sm text-gray-600">Create, edit, delete events and view attendance.</p>
				</Link>
				<Link to="/dashboard/admins" className="card p-4 hover:shadow-md">
					<h2 className="font-medium mb-1">Manage Admins</h2>
					<p className="text-sm text-gray-600">Super Admin only.</p>
				</Link>
				<a href="/" className="card p-4 hover:shadow-md">
					<h2 className="font-medium mb-1">Participant Check-in</h2>
					<p className="text-sm text-gray-600">Go to the check-in screen.</p>
				</a>
			</div>
		</Layout>
	);
}