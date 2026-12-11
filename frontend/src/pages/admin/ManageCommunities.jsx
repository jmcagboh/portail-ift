import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function ManageCommunities() {
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const load = () => api.get('/communities').then((res) => setList(res.data));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    await api.post('/communities', { name, description });
    setName('');
    setDescription('');
    load();
  };

  const remove = async (id) => {
    await api.delete(`/communities/${id}`);
    load();
  };

  return (
    <main style={{ padding: 24 }}>
      <h1>Gérer les communautés</h1>
      <form onSubmit={add} style={{ display: 'grid', gap: 8, maxWidth: 400 }}>
        <input placeholder="Nom" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button type="submit">Ajouter</button>
      </form>
      <ul>
        {list.map((c) => (
          <li key={c.id}>
            {c.name} <button onClick={() => remove(c.id)}>Supprimer</button>
          </li>
        ))}
      </ul>
    </main>
  );
}