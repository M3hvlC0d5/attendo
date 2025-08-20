import { useNavigate } from 'react-router-dom';

export function Root() {
	const navigate = useNavigate();
	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-gray-100">
			<div className="card max-w-md w-full p-6 text-center space-y-6">
				<h1 className="text-2xl font-semibold">Welcome to Attendo</h1>
				<p className="text-gray-600">Select your role to continue.</p>
				<div className="grid grid-cols-1 gap-3">
					<button className="btn btn-primary" onClick={() => navigate('/check-in')}>Participant</button>
					<button className="btn btn-outline" onClick={() => navigate('/dashboard')}>Admin</button>
				</div>
			</div>
		</div>
	);
}