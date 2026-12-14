import { useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const clicks = useRef([]);
  const cls = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '');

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
    <header className='navbar'>
      <div className='container navbar-inner'>
        <Link to='/' className='brand' onClick={onBrandClick}>
          <img src='/favicon.svg' alt='' className='brand-logo' /> Portail des communautés
        </Link>
        <nav className='nav-links'>
          <NavLink to='/' end className={cls}>Accueil</NavLink>
          <NavLink to='/communautes' className={cls}>Communautés</NavLink>
          <NavLink to='/evenements' className={cls}>Événements</NavLink>
          <NavLink to='/comptes-rendus' className={cls}>Comptes rendus</NavLink>
          <NavLink to='/conventions' className={cls}>Conventions</NavLink>
          <NavLink to='/archives' className={cls}>Archives</NavLink>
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
          <>
            <span className='user-name'>{user.fullName}</span>
            <button className='btn btn-ghost' onClick={logout}>Déconnexion</button>
          </>
        )}
      </div>
    </header>
  );
}