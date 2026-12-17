import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const clicks = useRef([]);
  const [open, setOpen] = useState(false);
  const cls = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '');

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const onBrandClick = (e) => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 2500), now];
    if (clicks.current.length >= 5) {
      clicks.current = [];
      e.preventDefault();
      navigate('/login');
    }
  };

  return (
    <header className={'navbar' + (open ? ' menu-open' : '')}>
      <div className='container navbar-inner'>
        <Link to='/' className='brand' onClick={onBrandClick}>
          <img src='/favicon.svg' alt='' className='brand-logo' /> Portail des communautés
        </Link>

        <button
          type='button'
          className='burger'
          aria-label='Menu'
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={'nav-links' + (open ? ' open' : '')}>
          <NavLink to='/' end className={cls}>Accueil</NavLink>
          <NavLink to='/communautes' className={cls}>Communautés</NavLink>
          <NavLink to='/evenements' className={cls}>Événements</NavLink>
          <NavLink to='/comptes-rendus' className={cls}>Comptes rendus</NavLink>
          <NavLink to='/conventions' className={cls}>Conventions</NavLink>
          <NavLink to='/archives' className={cls}>Archives</NavLink>
          <NavLink to='/suggestions' className={cls}>Suggestions</NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink to='/admin' className={cls}>Administration</NavLink>
          )}
          {user?.role === 'GESTIONNAIRE' && (
            <NavLink to='/admin/participants' className={cls}>Mon espace</NavLink>
          )}
          {user?.role === 'COMMUNITY_MANAGER' && (
            <NavLink to='/admin/comptes-rendus' className={cls}>Mon espace</NavLink>
          )}
        </nav>

        <span className='spacer' />

        {user && (
          <div className='nav-user'>
            <span className='user-name'>{user.fullName}</span>
            <button className='btn btn-ghost' onClick={logout}>Déconnexion</button>
          </div>
        )}
      </div>
    </header>
  );
}