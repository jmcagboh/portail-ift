import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const cls = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '');
  return (
    <header className='navbar'>
      <div className='container navbar-inner'>
        <Link to='/' className='brand'>
          <span className='brand-dot'>IFT</span> Portail des communautés
        </Link>
        <nav className='nav-links'>
          <NavLink to='/' end className={cls}>Accueil</NavLink>
          <NavLink to='/communautes' className={cls}>Communautés</NavLink>
          <NavLink to='/evenements' className={cls}>Événements</NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink to='/admin' className={cls}>Administration</NavLink>
          )}
        </nav>
        <span className='spacer' />
        {user ? (
          <>
            <span className='user-name'>{user.fullName}</span>
            <button className='btn btn-ghost' onClick={logout}>Déconnexion</button>
          </>
        ) : (
          <Link to='/login' className='btn btn-primary'>Connexion</Link>
        )}
      </div>
    </header>
  );
}