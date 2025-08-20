import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './styles.css';
import { Root } from './routes/Root';
import { CheckIn } from './routes/CheckIn';
import { Login } from './routes/Login';
import { Dashboard } from './routes/Dashboard';
import { Events } from './routes/Events';
import { EventDetail } from './routes/EventDetail';
import { Admins } from './routes/Admins';

const router = createBrowserRouter([
	{ path: '/', element: <Root /> },
	{ path: '/check-in', element: <CheckIn /> },
	{ path: '/dashboard', element: <Login /> },
	{ path: '/dashboard/home', element: <Dashboard /> },
	{ path: '/dashboard/events', element: <Events /> },
	{ path: '/dashboard/events/:id', element: <EventDetail /> },
	{ path: '/dashboard/admins', element: <Admins /> }
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<RouterProvider router={router} />
	</React.StrictMode>
);