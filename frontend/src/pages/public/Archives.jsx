import { useEffect, useState } from 'react';
import { Download, Eye, Search, FileText, Image as ImageIcon, Film, Table2, Presentation } from 'lucide-react';
import api from '../../api/client';
import Reveal from '../../components/Reveal';
import DocPreview from '../../components/DocPreview';
import { SkeletonGrid } from '../../components/Skeletons';

const categories = ['Convention', 'Compte rendu', 'Affiche', 'Photo', 'Rapport', 'Autre'];
const tones = ['violet', 'blue', 'yellow', 'red'];
const base = (import.meta.env.VITE_API_URL || 'https://portail-ift.onrender.com/api');

const sizeLabel = (n) =>
  n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' Ko' : (n / 1048576).toFixed(1) + ' Mo';

const typeInfo = (mime) => {
  if (mime.startsWith('image/')) return { Icon: ImageIcon, label: 'Image' };
  if (mime.startsWith('video/')) return { Icon: Film, label: 'Vidéo' };
  if (mime === 'application/pdf') return { Icon: FileText, label: 'PDF' };
  if (mime.includes('spreadsheet')) return { Icon: Table2, label: 'Excel' };
  if (mime.includes('presentation')) return { Icon: Presentation, label: 'PowerPoint' };
  return { Icon: FileText, label: 'Word' };
};

export default function Archives() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    api.get('/documents/public')
      .then((res) => setDocs(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = docs.filter(
    (d) =>
      (category === 'all' || d.category === category) &&
      (d.title + ' ' + (d.description || '') + ' ' + d.fileName).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className='container page'>
      <h1 className='page-title'>Archives</h1>
      <p className='page-sub'>Les documents publics des communautés : bilans, affiches, conventions, photos.</p>

      <div className='toolbar'>
        <div className='search'>
          <Search size={18} />
          <input placeholder='Rechercher un document...' value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className='filters'>
          <button className={`filter ${category === 'all' ? 'active' : ''}`} onClick={() => setCategory('all')}>Tous</button>
          {categories.map((c) => (
            <button key={c} className={`filter ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </div>

      {loading && <SkeletonGrid />}
      {!loading && filtered.length === 0 && <p className='empty'>Aucun document public pour le moment.</p>}

      <div className='grid'>
        {filtered.map((d, i) => {
          const { Icon, label } = typeInfo(d.mimeType);
          const isImage = d.mimeType.startsWith('image/');
          return (
            <Reveal key={d.id} delay={(i % 3) * 80}>
              <article className={`card community-card tone-${tones[i % tones.length]}`}>
                <button type='button' className='doc-thumb' onClick={() => setPreview(d)} aria-label={`Aperçu de ${d.title}`}>
                  {isImage ? (
                    <img src={`${base}/documents/${d.id}/view`} alt='' loading='lazy' />
                  ) : (
                    <span className='doc-thumb-icon'><Icon size={38} />{label}</span>
                  )}
                </button>
                <div className='card-body'>
                  <div className='badge-row'>
                    <span className='badge'>{d.category}</span>
                    <span className='muted'>{sizeLabel(d.size)}</span>
                  </div>
                  <h3>{d.title}</h3>
                  {d.description && <p className='muted'>{d.description}</p>}
                  {(d.community || d.event) && <div className='meta'>{d.event?.title || d.community?.name}</div>}
                  <div className='actions-row'>
                    <button className='btn btn-ghost btn-icon' onClick={() => setPreview(d)}>
                      <Eye size={16} /> Aperçu
                    </button>
                    <a className='btn btn-primary btn-icon' href={`${base}/documents/${d.id}/download`} rel='noreferrer'>
                      <Download size={16} /> Télécharger
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      {preview && (
        <DocPreview
          doc={preview}
          src={`${base}/documents/${preview.id}/view`}
          downloadHref={`${base}/documents/${preview.id}/download`}
          onClose={() => setPreview(null)}
        />
      )}
    </main>
  );
}