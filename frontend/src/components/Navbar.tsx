import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-slate-900'}`;

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="text-xl font-extrabold text-indigo-600">
          🎟️ EventHub
        </Link>
        {user ? (
          <div className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={linkClass}>Events</NavLink>
            <NavLink to="/bookings" className={linkClass}>My Bookings</NavLink>
            {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
            <span className="ml-2 hidden text-sm text-slate-500 sm:inline">Hi, {user.name}</span>
            <button onClick={logout} className="ml-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50">
              Log out
            </button>
          </div>
        ) : (
          <div className="flex gap-1">
            <NavLink to="/login" className={linkClass}>Log in</NavLink>
            <NavLink to="/register" className={linkClass}>Register</NavLink>
          </div>
        )}
      </nav>
    </header>
  );
}