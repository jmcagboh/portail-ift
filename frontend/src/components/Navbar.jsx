import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav style={{ display: 'flex', gap: 16, padding: 16 }}>
      <Link to="/">Accueil</Link>
      <Link to="/communautes">Communautés</Link>
      <Link to="/evenements">Événements</Link>
      {user?.role === 'ADMIN' && <Link to="/admin">Administration</Link>}
      <span style={{ marginLeft: 'auto' }}>
        {user ? (
          <button onClick={logout}>Déconnexion ({user.fullName})</button>
        ) : (
          <Link to="/login">Connexion</Link>
        )}
      </span>
    </nav>
  );
}