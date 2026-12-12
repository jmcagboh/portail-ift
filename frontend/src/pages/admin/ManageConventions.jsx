import { useEffect, useState } from 'react';
import { Plus, Trash2, Handshake, CalendarDays } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../components/Toast';

const empty = { communityId: '', title: '', partner: '', description: '', signedAt: '', expiresAt: '', documentUrl: '' };

export default function ManageConventions() {
  const toast = useToast();
  const [list, setList] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [form, setForm] = useState(empty);

  const load = () => api.get('/conventions').then((res) => setList(res.data));

  useEffect(() => {
    load();
    api.get('/communities').then((res) => setCommunities(res.data));
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/conventions', form);
      toast.success('Convention enregistrée');
      setForm(empty);
      load();
    } catch {
      toast.error('Ajout impossible : vérifie les champs');
    }
  };

  const remove = async (id) => {
    await api.delete(`/conventions/${id}`);
    toast.success('Convention supprimée');
    load();
  };

  return (
    <main className='container page'>
      <h1 className='page-title'>Gérer les conventions</h1>
      <p className='page-sub'>Enregistrez les partenariats signés avec les communautés.</p>
      <div className='split'>
        <form onSubmit={add} className='card card-pad form'>
          <h3>Nouvelle convention</h3>
          <div className='field'>
            <label>Communauté</label>
            <select value={form.communityId} onChange={set('communityId')} required>
              <option value=''>Choisir...</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className='field'>
            <label>Titre</label>
            <input value={form.title} onChange={set('title')} required />
          </div>
          <div className='field'>
            <label>Partenaire</label>
            <input value={form.partner} onChange={set('partner')} required />
          </div>
          <div className='field'>
            <label>Description (facultatif)</label>
            <textarea rows={3} value={form.description} onChange={set('description')} />
          </div>
          <div className='field'>
            <label>Date de signature</label>
            <input type='date' value={form.signedAt} onChange={set('signedAt')} required />
          </div>
          <div className='field'>
            <label>Date d’expiration (facultatif)</label>
            <input type='date' value={form.expiresAt} onChange={set('expiresAt')} />
          </div>
          <div className='field'>
            <label>Lien du document (facultatif)</label>
            <input type='url' value={form.documentUrl} onChange={set('documentUrl')} />
          </div>
          <button type='submit' className='btn btn-primary btn-icon'><Plus size={16} /> Enregistrer</button>
        </form>

        <section className='card card-pad'>
          <h3>Conventions ({list.length})</h3>
          {list.map((c) => (
            <div key={c.id} className='row'>
              <div className='row-main'>
                <strong>{c.title}</strong>
                <span className='meta'><Handshake size={14} /> {c.partner} - {c.community?.name}</span>
                <span className='meta'><CalendarDays size={14} /> {new Date(c.signedAt).toLocaleDateString('fr-FR')}</span>
              </div>
              <button className='btn btn-danger btn-icon' onClick={() => remove(c.id)}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}