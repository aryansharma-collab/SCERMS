export const API_URL = 'http://localhost:5000/api';
export const SOCKET_URL = 'http://localhost:5000';

export const ROLES = {
  STUDENT: 'student',
  FACULTY: 'faculty',
  ADMIN: 'admin',
};

export const EVENT_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const RESOURCE_TYPES = [
  { value: 'hall', label: 'Hall', icon: '🏛️' },
  { value: 'lab', label: 'Lab', icon: '🔬' },
  { value: 'projector', label: 'Projector', icon: '📽️' },
  { value: 'equipment', label: 'Equipment', icon: '🔧' },
  { value: 'other', label: 'Other', icon: '📦' },
];

export const STATUS_COLORS = {
  draft: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/30' },
  pending: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  approved: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  rejected: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30' },
};
