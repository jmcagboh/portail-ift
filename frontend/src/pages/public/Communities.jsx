import { useEffect, useState } from 'react';
import api from '../../api/client';

const tones = ['violet', 'blue', 'yellow', 'red'];

export default function Communities() {
  const [list, setList] = useState([]);

  useEffect(() => {
    api.get('/communities').then((res) => setList(res.data));
  }, []);

  return (
    <main className='container page'>
      <h1 className='page-title'>Communautés tech de Lomé</h1>
      <p className='page-sub'>Les communautés partenaires de l'Institut français du Togo.</p>
      {list.length === 0 && <p className='empty'>Aucune communauté pour le moment.</p>}
      <div className='grid'>
        {list.map((c, i) => (
          <article key={c.id} className={`card community-card tone-${tones[i % tones.length]}`}>
            <div className='card-bar' />
            <div className='card-body'>
              <div className='avatar'>{c.name.charAt(0).toUpperCase()}</div>
              <h3>{c.name}</h3>
              <p className='muted'>{c.description}</p>
              <span className='badge'>{c._count?.events ?? 0} événement(s)</span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}