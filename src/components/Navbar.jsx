import { ShieldCheck } from 'lucide-react'
import { ROLE_LABELS } from '../constants/roles'
export default function Navbar({ user, userRole }) { const initial = user?.email?.[0]?.toUpperCase() || 'U'; return <header className="navbar"><div className="navbar-title">Final Screening Operations</div><div className="user-summary"><ShieldCheck size={18} /><span>{ROLE_LABELS[userRole] || 'Role pending'} · {user?.email || 'Signed in'}</span><div className="avatar">{initial}</div></div></header> }
