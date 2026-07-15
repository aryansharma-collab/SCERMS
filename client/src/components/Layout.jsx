import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import NotificationBell from './NotificationBell';
import {
  HiOutlineHome, HiOutlineCalendar, HiOutlineCube, HiOutlineClipboardCheck,
  HiOutlineChartBar, HiOutlineUsers, HiOutlineLogout, HiOutlineMenu, HiOutlineX,
  HiOutlinePlusCircle,
} from 'react-icons/hi';

const NAV = {
  all: [
    { to: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { to: '/events', label: 'Events', icon: HiOutlineCalendar },
    { to: '/resources', label: 'Resources', icon: HiOutlineCube },
  ],
  creator: [
    { to: '/events/create', label: 'Create Event', icon: HiOutlinePlusCircle },
  ],
  admin: [
    { to: '/admin/approvals', label: 'Approvals', icon: HiOutlineClipboardCheck },
    { to: '/admin/resources', label: 'Manage Resources', icon: HiOutlineCube },
    { to: '/admin/users', label: 'Users', icon: HiOutlineUsers },
    { to: '/admin/reports', label: 'Reports', icon: HiOutlineChartBar },
  ],
};

function SidebarLink({ to, label, icon: Icon, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium transition-colors duration-100
        ${isActive
          ? 'bg-indigo-600/10 text-indigo-400'
          : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'}`
      }
    >
      <Icon className="w-[18px] h-[18px] flex-shrink-0" />
      {label}
    </NavLink>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const links = [
    ...NAV.all,
    ...(user?.role === 'student' || user?.role === 'faculty' ? NAV.creator : []),
  ];
  const adminLinks = user?.role === 'admin' ? NAV.admin : [];

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 h-14 flex items-center border-b border-gray-800/60">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">S</div>
          <span className="text-sm font-semibold text-white tracking-tight">SCERMS</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="section-label px-3 mb-2">Navigation</p>
        {links.map((l) => (
          <SidebarLink key={l.to} {...l} onClick={() => setMobileOpen(false)} />
        ))}

        {adminLinks.length > 0 && (
          <>
            <div className="my-3 border-t border-gray-800/60" />
            <p className="section-label px-3 mb-2">Admin</p>
            {adminLinks.map((l) => (
              <SidebarLink key={l.to} {...l} onClick={() => setMobileOpen(false)} />
            ))}
          </>
        )}
      </nav>

      {/* User */}
      <div className="px-3 py-3 border-t border-gray-800/60">
        <div className="flex items-center gap-2.5 px-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center text-[11px] font-semibold text-gray-300">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-gray-200 truncate">{user?.name}</p>
            <p className="text-[11px] text-gray-500 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-[13px] text-gray-500 hover:text-red-400 hover:bg-red-500/5 transition-colors"
        >
          <HiOutlineLogout className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0F1A] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-56 flex-shrink-0 border-r border-gray-800/60 bg-[#0d1117] flex-col fixed inset-y-0 left-0 z-30">
        <Sidebar />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -224 }} animate={{ x: 0 }} exit={{ x: -224 }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="fixed inset-y-0 left-0 w-56 bg-[#0d1117] border-r border-gray-800 z-50 lg:hidden flex flex-col"
            >
              <Sidebar />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 lg:ml-56 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-14 bg-[#0B0F1A]/80 backdrop-blur-md border-b border-gray-800/60 flex items-center justify-between px-4 lg:px-6">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-1.5 rounded-md hover:bg-gray-800 text-gray-400"
          >
            <HiOutlineMenu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <NotificationBell />
            <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center text-[11px] font-semibold text-gray-300 lg:hidden">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1200px]">
          {children}
        </main>
      </div>
    </div>
  );
}
