import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { api, me } from '../lib/api';
import { useNavigate, Link } from 'react-router-dom';

type Event = { id: string; name: string; startDate: string; sessionCount: number };

export function Events() {
	const [events, setEvents] = useState<Event[]>([]);
	const [name, setName] = useState('');
	const [startDate, setStartDate] = useState('');
	const [sessionCount, setSessionCount] = useState(1);
	const navigate = useNavigate();
	useEffect(() => {
		me().catch(() => navigate('/dashboard'));
		api.get('/events').then((r) => setEvents(r.data));
	}, [navigate]);
	async function createEvent(e: React.FormEvent) {
		e.preventDefault();
		const { data } = await api.post('/events', { name, startDate, sessionCount });
		setEvents((prev) => [data, ...prev]);
		setName(''); setStartDate(''); setSessionCount(1);
	}
	return (
		<Layout>
			<div className="flex items-center justify-between mb-4">
				<h1 className="text-xl font-semibold">Events</h1>
			</div>
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<div className="card p-4 md:col-span-1">
					<h2 className="font-medium mb-2">Create Event</h2>
					<form onSubmit={createEvent} className="space-y-2">
						<input className="input" placeholder="Event name" value={name} onChange={(e) => setName(e.target.value)} required />
						<label className="label">Start Date</label>
						<input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
						<label className="label"># Sessions (days)</label>
						<input className="input" type="number" min={1} value={sessionCount} onChange={(e) => setSessionCount(Number(e.target.value))} required />
						<button className="btn btn-primary w-full">Create</button>
					</form>
				</div>
				<div className="md:col-span-2 space-y-3">
					{events.map((ev) => (
						<Link key={ev.id} to={`/dashboard/events/${ev.id}`} className="card p-4 block hover:shadow-md">
							<div className="flex items-center justify-between">
								<div>
									<h3 className="font-medium">{ev.name}</h3>
									<p className="text-sm text-gray-600">{new Date(ev.startDate).toLocaleDateString()} • {ev.sessionCount} sessions</p>
								</div>
								<span className="text-[var(--brand-green)]">View →</span>
							</div>
						</Link>
					))}
				</div>
			</div>
		</Layout>
	);
}