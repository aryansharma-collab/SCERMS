import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0F1A]">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-800 tabular-nums">404</h1>
        <p className="text-gray-500 mt-2 mb-6">Page not found</p>
        <Link to="/dashboard" className="btn-primary">Go to Dashboard</Link>
      </div>
    </div>
  );
}
