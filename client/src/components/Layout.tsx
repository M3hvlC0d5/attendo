import { Link } from 'react-router-dom';

export function Layout({ children }: { children: React.ReactNode }) {
	return (
		<div className="min-h-screen bg-gray-50">
			<header className="bg-black text-white">
				<div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
					<Link to="/" className="font-semibold">Attendo</Link>
					<nav className="space-x-4 text-sm">
						<Link to="/dashboard/home" className="hover:underline">Dashboard</Link>
						<Link to="/dashboard/events" className="hover:underline">Events</Link>
						<Link to="/dashboard/admins" className="hover:underline">Admins</Link>
					</nav>
				</div>
			</header>
			<main className="mx-auto max-w-6xl p-4">{children}</main>
		</div>
	);
}