import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../api/client';
import { imageUrl } from '../../api/images';
import Reveal from '../../components/Reveal';
import DocPreview from '../../components/DocPreview';
import { SkeletonGrid } from '../../components/Skeletons';

const tones = ['violet', 'blue', 'yellow', 'red'];

export default function Communities() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    api.get('/communities')
      .then((res) => setList(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = list.filter((c) =>
    (c.name + ' ' + c.description).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className='container page'>
      <h1 className='page-title'>Communautés tech de Lomé</h1>
      <p className='page-sub'>Les communautés partenaires de l'Institut français du Togo.</p>

      <div className='toolbar'>
        <div className='search'>
          <Search size={18} />
          <input placeholder='Rechercher une communauté...' value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {loading && <SkeletonGrid />}
      {!loading && filtered.length === 0 && <p className='empty'>Aucune communauté trouvée.</p>}

      <div className='grid'>
        {filtered.map((c, i) => (
          <Reveal key={c.id} delay={(i % 3) * 80}>
            <article className={`card community-card tone-${tones[i % tones.length]}`}>
              {c.imageId ? (
                <button type='button' className='cover cover-contain' onClick={() => setPreview(c)} aria-label={`Voir l’image de ${c.name}`}>
                  <img src={imageUrl(c.imageId)} alt='' loading='lazy' />
                </button>
              ) : (
                <div className='card-bar' />
              )}
              <div className='card-body'>
                {!c.imageId && <div className='avatar'>{c.name.charAt(0).toUpperCase()}</div>}
                <h3>{c.name}</h3>
                <p className='muted'>{c.description}</p>
                <span className='badge'>{c._count?.events ?? 0} événement(s)</span>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      {preview && (
        <DocPreview
          doc={{ title: preview.name, mimeType: 'image/webp' }}
          src={imageUrl(preview.imageId)}
          onClose={() => setPreview(null)}
        />
      )}
    </main>
  );
}