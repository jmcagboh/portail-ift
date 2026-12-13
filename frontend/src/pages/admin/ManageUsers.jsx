import { useEffect, useState } from 'react';
import { UserPlus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';

const labels = {
  ADMIN: 'Administrateur',
  GESTIONNAIRE: 'Gestionnaire',
  COMMUNITY_MANAGER: 'Responsable de communauté',
  USER: 'Utilisateur',
};

const empty = { fullName: '', email: '', password: '', role: 'GESTIONNAIRE' };

export default function ManageUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);

  const load = () => api.get('/users').then((res) => setList(res.data));
  useEffect(() => { load(); }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', form);
      toast.success('Compte créé');
      setForm(empty);
      load();
    } catch (err) {
      const message = err.response?.data?.message;
      toast.error(Array.isArray(message) ? message.join(', ') : message || 'Création impossible');
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      toast.success('Compte supprimé');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Suppression impossible');
    }
  };

  return (
    <main className='container page'>
      <h1 className='page-title'>Gérer les utilisateurs</h1>
      <p className='page-sub'>Les comptes sont créés uniquement par un administrateur. Il n existe pas d inscription publique.</p>
      <div className='split'>
        <form onSubmit={add} className='card card-pad form'>
          <h3>Nouveau compte</h3>
          <div className='field'>
            <label>Nom complet</label>
            <input value={form.fullName} onChange={set('fullName')} required />
          </div>
          <div className='field'>
            <label>Email</label>
            <input type='email' value={form.email} onChange={set('email')} required />
          </div>
          <div className='field'>
            <label>Mot de passe provisoire (8 caractères minimum)</label>
            <input type='password' minLength={8} value={form.password} onChange={set('password')} required />
          </div>
          <div className='field'>
            <label>Rôle</label>
            <select value={form.role} onChange={set('role')}>
              <option value='ADMIN'>Administrateur</option>
              <option value='GESTIONNAIRE'>Gestionnaire</option>
              <option value='COMMUNITY_MANAGER'>Responsable de communauté</option>
            </select>
          </div>
          <button type='submit' className='btn btn-primary btn-icon'><UserPlus size={16} /> Créer le compte</button>
        </form>

        <section className='card card-pad'>
          <h3>Comptes ({list.length})</h3>
          {list.map((u) => (
            <div key={u.id} className='row'>
              <div className='row-main'>
                <strong>{u.fullName}</strong>
                <span className='muted'>{u.email}</span>
                <span className='badge'>{labels[u.role] || u.role}</span>
              </div>
              {u.id !== me?.id && (
                <button className='btn btn-danger btn-icon' onClick={() => remove(u.id)}><Trash2 size={16} /></button>
              )}
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}