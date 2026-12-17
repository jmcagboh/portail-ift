import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  CalendarDays,
  Users,
  FileText,
  Handshake,
  Archive,
  MessageSquare,
  UserCog,
  LogOut,
  Globe,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const items = [
  { to: '/admin', end: true, label: 'Vue d’ensemble', icon: LayoutDashboard, roles: ['ADMIN'] },
  { to: '/admin/communautes', label: 'Communautés', icon: Building2, roles: ['ADMIN'] },
  { to: '/admin/evenements', label: 'Événements', icon: CalendarDays, roles: ['ADMIN', 'GESTIONNAIRE'] },
  { to: '/admin/participants', label: 'Participants', icon: Users, roles: ['ADMIN', 'GESTIONNAIRE'] },
  { to: '/admin/comptes-rendus', label: 'Comptes rendus', icon: FileText, roles: ['ADMIN', 'GESTIONNAIRE', 'COMMUNITY_MANAGER'] },
  { to: '/admin/conventions', label: 'Conventions', icon: Handshake, roles: ['ADMIN'] },
  { to: '/admin/archives', label: 'Archives', icon: Archive, roles: ['ADMIN', 'GESTIONNAIRE'] },
  { to: '/admin/suggestions', label: 'Suggestions', icon: MessageSquare, roles: ['ADMIN', 'GESTIONNAIRE'] },
  { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: UserCog, roles: ['ADMIN'] },
];

const roleLabels = {
  ADMIN: 'Administrateur',
  GESTIONNAIRE: 'Gestionnaire',
  COMMUNITY_MANAGER: 'Responsable de communauté',
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const visible = items.filter((i) => i.roles.includes(user.role));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className='admin-shell'>
      <aside className={'admin-side' + (open ? ' open' : '')}>
        <div className='admin-bar'>
          <Link to='/admin' className='admin-brand'>
            <img src='/favicon.svg' alt='' className='brand-logo' />
            <div>
              <strong>IFT Hub</strong>
              <span>Espace de gestion</span>
            </div>
          </Link>
          <button
            type='button'
            className='admin-burger'
            aria-label='Menu'
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <div className='admin-menu'>
          <nav className='admin-nav'>
            {visible.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => 'admin-link' + (isActive ? ' active' : '')}
                >
                  <Icon size={18} /> {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className='admin-side-bottom'>
            <Link to='/' className='admin-link'><Globe size={18} /> Voir le site public</Link>
            <button className='admin-link' onClick={logout}><LogOut size={18} /> Déconnexion</button>
          </div>
        </div>
      </aside>

      <div className='admin-main'>
        <header className='admin-top'>
          <div className='admin-user'>
            <div className='admin-avatar'>{user.fullName.charAt(0).toUpperCase()}</div>
            <div>
              <strong>{user.fullName}</strong>
              <span>{roleLabels[user.role] || user.role}</span>
            </div>
          </div>
        </header>
        <Outlet />
      </div>
    </div>
  );
}