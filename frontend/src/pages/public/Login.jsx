import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'GESTIONNAIRE') navigate('/admin/participants');
      else if (user.role === 'COMMUNITY_MANAGER') navigate('/admin/comptes-rendus');
      else navigate('/');
    } catch {
      setError('Email ou mot de passe incorrect');
    }
  };

  return (
    <main className='container'>
      <form onSubmit={submit} className='card card-pad form auth-card'>
        <h2>Connexion</h2>
        <p className='hint'>Espace réservé aux comptes créés par un administrateur.</p>
        <div className='field'>
          <label>Email</label>
          <input type='email' value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className='field'>
          <label>Mot de passe</label>
          <input type='password' value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <p className='error'>{error}</p>}
        <button type='submit' className='btn btn-primary'>Se connecter</button>
      </form>
    </main>
  );
}