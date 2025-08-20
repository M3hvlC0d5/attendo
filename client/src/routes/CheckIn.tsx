import { useEffect, useState } from 'react';
import { api, listPublicEvents } from '../lib/api';

type Event = { id: string; name: string };

export function CheckIn() {
	const [events, setEvents] = useState<Event[]>([]);
	const [email, setEmail] = useState('');
	const [eventId, setEventId] = useState('');
	const [message, setMessage] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		listPublicEvents().then((r) => setEvents(r));
	}, []);

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		setLoading(true);
		setMessage(null);
		try {
			await api.post('/participants/check-in', { email, eventId });
			setMessage('Check-in successful. Have a great session!');
			setEmail('');
		} catch (e: any) {
			setMessage(e?.response?.data?.message || 'Check-in failed');
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-gray-100">
			<div className="card max-w-md w-full p-6 space-y-4">
				<h1 className="text-xl font-semibold">Participant Check-in</h1>
				<form onSubmit={submit} className="space-y-3">
					<label className="label">Event</label>
					<select className="input" value={eventId} onChange={(e) => setEventId(e.target.value)} required>
						<option value="" disabled>Select an event</option>
						{events.map((ev) => (
							<option key={ev.id} value={ev.id}>{ev.name}</option>
						))}
					</select>
					<label className="label">Email</label>
					<input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
					<button className="btn btn-primary w-full" disabled={loading}>
						{loading ? 'Checking in...' : 'Check In'}
					</button>
				</form>
				{message && <p className="text-center text-sm text-gray-700">{message}</p>}
			</div>
		</div>
	);
}