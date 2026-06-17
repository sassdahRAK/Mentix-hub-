import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <p className="font-bold text-gray-800">MENTIX-Hub</p>
          <p className="text-xs text-gray-400">© 2024 MENTIX-Hub. Modern Academic collaboration</p>
        </div>
        <div className="flex items-center gap-6 text-sm text-gray-500">
          <Link to="#" className="hover:text-gray-800">About</Link>
          <Link to="#" className="hover:text-gray-800">Guidelines</Link>
          <Link to="#" className="hover:text-gray-800">Privacy</Link>
          <Link to="#" className="hover:text-gray-800">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
