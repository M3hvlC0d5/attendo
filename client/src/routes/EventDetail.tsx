import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { api, me } from '../lib/api';

type Event = { id: string; name: string; startDate: string; sessionCount: number };

type Participant = { id: string; name: string; email: string };

type Stats = { participantsCount: number; overallRate: number; sessions: Array<{ sessionIndex: number; date: string; attended: number; total: number; rate: number }> };

export function EventDetail() {
	const { id } = useParams();
	const navigate = useNavigate();
	const [event, setEvent] = useState<Event | null>(null);
	const [participants, setParticipants] = useState<Participant[]>([]);
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [stats, setStats] = useState<Stats | null>(null);
	const fileRef = useRef<HTMLInputElement | null>(null);

	useEffect(() => {
		me().catch(() => navigate('/dashboard'));
		if (!id) return;
		api.get(`/events/${id}`).then((r) => setEvent(r.data));
		api.get(`/participants`, { params: { eventId: id } }).then((r) => setParticipants(r.data));
		api.get(`/events/${id}/stats`).then((r) => setStats(r.data));
	}, [id, navigate]);

	async function addParticipant(e: React.FormEvent) {
		e.preventDefault();
		if (!id) return;
		const { data } = await api.post('/participants', { name, email, eventId: id });
		setParticipants((prev) => [data, ...prev]);
		setName(''); setEmail('');
	}

	async function deleteParticipant(pid: string) {
		await api.delete(`/participants/${pid}`);
		setParticipants((prev) => prev.filter((p) => p.id !== pid));
	}

	async function importCsv(merge: boolean) {
		if (!id || !fileRef.current?.files?.[0]) return;
		const fd = new FormData();
		fd.append('file', fileRef.current.files[0]);
		fd.append('eventId', id);
		fd.append('merge', String(merge));
		await api.post('/participants/import', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
		const { data } = await api.get(`/participants`, { params: { eventId: id } });
		setParticipants(data);
	}

	const overallPercent = useMemo(() => stats ? Math.round(stats.overallRate * 100) : 0, [stats]);

	return (
		<Layout>
			{!event ? (
				<p>Loading...</p>
			) : (
				<div className="space-y-6">
					<div className="flex items-center justify-between">
						<h1 className="text-xl font-semibold">{event.name}</h1>
						<div className="flex items-center gap-2">
							<a className="btn btn-outline" href={`http://localhost:4000/api/events/${event.id}/export`}>
								Export CSV
							</a>
						</div>
					</div>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="card p-4">
							<h2 className="font-medium mb-2">Attendance Stats</h2>
							{stats ? (
								<div className="space-y-2 text-sm">
									<p>Overall attendance: <span className="font-medium">{overallPercent}%</span></p>
									<div>
										<table className="table text-sm">
											<thead>
												<tr>
													<th className="th">Session</th>
													<th className="th">Date</th>
													<th className="th">Attended</th>
													<th className="th">Rate</th>
												</tr>
											</thead>
											<tbody>
												{stats.sessions.map((s) => (
													<tr key={s.sessionIndex}>
														<td className="td">{s.sessionIndex}</td>
														<td className="td">{new Date(s.date).toLocaleDateString()}</td>
														<td className="td">{s.attended}/{s.total}</td>
														<td className="td">{Math.round(s.rate * 100)}%</td>
													</tr>
												))}
											</tbody>
										</table>
									</div>
								</div>
							) : (
								<p className="text-sm text-gray-600">No stats.</p>
							)}
						</div>
						<div className="card p-4">
							<h2 className="font-medium mb-2">Import Participants</h2>
							<input ref={fileRef} type="file" accept=".csv" className="mb-2" />
							<div className="flex gap-2">
								<button className="btn btn-outline" onClick={() => importCsv(true)}>Merge</button>
								<button className="btn btn-primary" onClick={() => importCsv(false)}>Replace</button>
							</div>
						</div>
						<div className="card p-4 md:col-span-2">
							<h2 className="font-medium mb-2">Participants</h2>
							<form onSubmit={addParticipant} className="flex flex-col md:flex-row gap-2 mb-3">
								<input className="input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
								<input className="input" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
								<button className="btn btn-primary">Add</button>
							</form>
							<table className="table">
								<thead>
									<tr>
										<th className="th">Name</th>
										<th className="th">Email</th>
										<th className="th w-24"></th>
									</tr>
								</thead>
								<tbody>
									{participants.map((p) => (
										<tr key={p.id}>
											<td className="td">{p.name}</td>
											<td className="td">{p.email}</td>
											<td className="td text-right">
												<button className="btn btn-outline" onClick={() => deleteParticipant(p.id)}>Delete</button>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			)}
		</Layout>
	);
}