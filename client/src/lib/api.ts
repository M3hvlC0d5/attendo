import axios from 'axios';

export const api = axios.create({
	baseURL: 'http://localhost:4000/api',
	withCredentials: true
});

export async function login(email: string, password: string) {
	const { data } = await api.post('/auth/login', { email, password });
	return data as { id: string; email: string; role: 'ADMIN' | 'SUPERADMIN' };
}

export async function me() {
	const { data } = await api.get('/auth/me');
	return data as { id: string; email: string; role: 'ADMIN' | 'SUPERADMIN' };
}

export async function logout() {
	await api.post('/auth/logout');
}

export async function listPublicEvents() {
	const { data } = await api.get('/public/events');
	return data as Array<{ id: string; name: string; startDate: string; sessionCount: number }>;
}