import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function Communities() {
  const [list, setList] = useState([]);

  useEffect(() => {
    api.get('/communities').then((res) => setList(res.data));
  }, []);

  return (
    <main style={{ padding: 24 }}>
      <h1>Communautés tech de Lomé</h1>
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {list.map((c) => (
          <article key={c.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16 }}>
            <h3>{c.name}</h3>
            <p>{c.description}</p>
            <small>{c._count.events} événement(s)</small>
          </article>
        ))}
      </div>
    </main>
  );
}