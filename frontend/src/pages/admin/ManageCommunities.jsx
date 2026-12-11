import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function ManageCommunities() {
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get('/communities').then((res) => setList(res.data));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/communities', { name, description });
      setName('');
      setDescription('');
      load();
    } catch {
      setError('Ajout impossible : le nom existe peut-être déjà');
    }
  };

  const remove = async (id) => {
    await api.delete(`/communities/${id}`);
    load();
  };

  return (
    <main className='container page'>
      <h1 className='page-title'>Gérer les communautés</h1>
      <p className='page-sub'>Ajoutez ou supprimez les communautés tech partenaires.</p>
      <div className='split'>
        <form onSubmit={add} className='card card-pad form'>
          <h3>Nouvelle communauté</h3>
          <div className='field'>
            <label>Nom</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className='field'>
            <label>Description</label>
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>
          {error && <p className='error'>{error}</p>}
          <button type='submit' className='btn btn-primary'>Ajouter</button>
        </form>

        <section className='card card-pad'>
          <h3>Communautés ({list.length})</h3>
          {list.map((c) => (
            <div key={c.id} className='row'>
              <div className='row-main'>
                <strong>{c.name}</strong>
                <span className='muted'>{c.description}</span>
              </div>
              <button className='btn btn-danger' onClick={() => remove(c.id)}>Supprimer</button>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}