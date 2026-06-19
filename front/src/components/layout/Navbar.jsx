import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

export default function Navbar() {
  const { user } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-purple-700 border-b-2 border-purple-700 pb-0.5' : 'text-gray-600 hover:text-gray-900'
    }`;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-purple-700 tracking-tight">
          MENTIX-Hub
        </Link>

        {/* Center nav */}
        {user && (
          <div className="flex items-center gap-8">
            <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
            <NavLink to="/upload" className={navLinkClass}>Upload</NavLink>
            <NavLink to="/mentors" className={navLinkClass}>Mentor Project</NavLink>
          </div>
        )}

        {/* Right side */}
        <div className="flex items-center gap-4">
          {user && (
            <>
              {/* Search */}
              <div className="hidden md:flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-gray-400">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search projects...."
                  className="bg-transparent text-sm outline-none w-44 placeholder-gray-400"
                />
              </div>

              {/* Inbox icon */}
              <Link to="/inbox" className="text-gray-500 hover:text-gray-700 p-1">
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </Link>

              {/* Avatar — click goes directly to profile */}
              <Link to={`/profile/${user?.id}`} className="focus:outline-none rounded-full ring-2 ring-transparent hover:ring-purple-300 transition-all">
                <Avatar src={user?.avatar_url} name={user?.full_name || user?.username} size={36} />
              </Link>
            </>
          )}

          {!user && (
            <div className="flex gap-3">
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900">Login</Link>
              <Link to="/register" className="text-sm font-medium bg-purple-700 text-white px-4 py-2 rounded-lg hover:bg-purple-800">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
