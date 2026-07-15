import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import { HiOutlineUsers } from 'react-icons/hi';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me').then(() => {
      // Use a custom endpoint or list from events organizers
      // For now, display the stats-based user info
    });
    // We'll fetch users via a reports-like approach
    api.get('/reports/stats').then((res) => {
      setUsers([]); // Users list would need a dedicated endpoint
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div><h1 className="page-title flex items-center gap-3"><HiOutlineUsers className="w-8 h-8 text-primary-400" />User Management</h1><p className="text-surface-400 mt-1">View registered users.</p></div>
      <div className="glass-card p-8 text-center">
        <HiOutlineUsers className="w-16 h-16 text-surface-600 mx-auto mb-4" />
        <p className="text-surface-300">User listing is available via the admin dashboard stats.</p>
        <p className="text-surface-500 text-sm mt-1">Users are managed through the registration system.</p>
      </div>
    </div>
  );
}
