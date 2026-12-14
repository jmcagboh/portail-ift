import { useEffect, useState } from 'react';
import { Upload, Download, Eye, Archive, ArchiveRestore, Trash2, Search, Globe, Lock } from 'lucide-react';
import api from '../../api/client';
import { useToast } from '../../components/Toast';
import DocPreview from '../../components/DocPreview';

const categories = ['Convention', 'Compte rendu', 'Affiche', 'Photo', 'Rapport', 'Autre'];
const empty = {
  title: '',
  description: '',
  category: 'Autre',
  isPublic: 'false',
  communityId: '',
  eventId: '',
  conventionId: '',
};

const sizeLabel = (n) =>
  n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' Ko' : (n / 1048576).toFixed(1) + ' Mo';

export default function ManageArchives() {
  const toast = useToast();
  const [docs, setDocs] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [events, setEvents] = useState([]);
  const [conventions, setConventions] = useState([]);
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [showArchived, setShowArchived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);

  const load = () => api.get('/documents').then((res) => setDocs(res.data));

  useEffect(() => {
    load();
    api.get('/communities').then((res) => setCommunities(res.data));
    api.get('/events').then((res) => setEvents(res.data));
    api.get('/conventions').then((res) => setConventions(res.data));
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Choisissez un fichier');
      return;
    }
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    data.append('file', file);
    setBusy(true);
    try {
      await api.post('/documents', data);
      toast.success('Document archivé');
      setForm(empty);
      setFile(null);
      setFileKey((k) => k + 1);
      load();
    } catch (err) {
      const message = err.response?.data?.message;
      toast.error(Array.isArray(message) ? message.join(', ') : message || 'Envoi impossible (8 Mo maximum)');
    }
    setBusy(false);
  };

  const download = async (d) => {
    const res = await api.get(`/documents/${d.id}/private-download`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = d.fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openPreview = async (d) => {
    try {
      const res = await api.get(`/documents/${d.id}/private-view`, { responseType: 'blob' });
      setPreview({ doc: d, src: URL.createObjectURL(res.data) });
    } catch {
      toast.error('Aperçu impossible');
    }
  };

  const closePreview = () => {
    if (preview) URL.revokeObjectURL(preview.src);
    setPreview(null);
  };

  const toggleArchive = async (d) => {
    await api.patch(`/documents/${d.id}/archive`, { archived: !d.archived });
    toast.success(d.archived ? 'Document restauré' : 'Document archivé');
    load();
  };

  const remove = async (d) => {
    await api.delete(`/documents/${d.id}`);
    toast.success('Document supprimé');
    load();
  };

  const shown = docs.filter(
    (d) =>
      d.archived === showArchived &&
      (category === 'all' || d.category === category) &&
      (d.title + ' ' + (d.description || '') + ' ' + d.fileName).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className='container page'>
      <h1 className='page-title'>Archives</h1>
      <p className='page-sub'>Déposez les documents du réseau. Les documents publics apparaissent sur le site, les autres restent réservés à l’équipe.</p>

      <div className='split'>
        <form onSubmit={submit} className='card card-pad form'>
          <h3>Nouveau document</h3>
          <div className='field'>
            <label>Titre</label>
            <input value={form.title} onChange={set('title')} required />
          </div>
          <div className='field'>
            <label>Description (facultatif)</label>
            <textarea rows={2} value={form.description} onChange={set('description')} />
          </div>
          <div className='field'>
            <label>Catégorie</label>
            <select value={form.category} onChange={set('category')}>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className='field'>
            <label>Visibilité</label>
            <select value={form.isPublic} onChange={set('isPublic')}>
              <option value='false'>Privé, équipe uniquement</option>
              <option value='true'>Public, visible sur le site</option>
            </select>
          </div>
          <div className='field'>
            <label>Communauté liée (facultatif)</label>
            <select value={form.communityId} onChange={set('communityId')}>
              <option value=''>Aucune</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className='field'>
            <label>Événement lié (facultatif)</label>
            <select value={form.eventId} onChange={set('eventId')}>
              <option value=''>Aucun</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </select>
          </div>
          <div className='field'>
            <label>Convention liée (facultatif)</label>
            <select value={form.conventionId} onChange={set('conventionId')}>
              <option value=''>Aucune</option>
              {conventions.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
          <div className='field'>
            <label>Fichier (PDF, Word, Excel, PowerPoint, JPG, PNG, MP4 - 8 Mo maximum)</label>
            <input key={fileKey} type='file' onChange={(e) => setFile(e.target.files[0] || null)} required />
          </div>
          <button type='submit' className='btn btn-primary btn-icon' disabled={busy}>
            <Upload size={16} /> {busy ? 'Envoi...' : 'Déposer le document'}
          </button>
        </form>

        <section className='card card-pad'>
          <div className='toolbar'>
            <div className='search'>
              <Search size={18} />
              <input placeholder='Rechercher...' value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className='field'>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value='all'>Toutes les catégories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className='row-between'>
            <h3>{showArchived ? 'Documents archivés' : 'Documents'} ({shown.length})</h3>
            <button className='btn btn-ghost btn-icon' onClick={() => setShowArchived(!showArchived)}>
              {showArchived ? <ArchiveRestore size={16} /> : <Archive size={16} />}
              {showArchived ? 'Voir les documents actifs' : 'Voir les archivés'}
            </button>
          </div>

          {shown.length === 0 && <p className='muted'>Aucun document.</p>}
          {shown.map((d) => (
            <div key={d.id} className='row'>
              <div className='row-main'>
                <strong>{d.title}</strong>
                <span className='muted'>{d.category} · {sizeLabel(d.size)} · {new Date(d.createdAt).toLocaleDateString('fr-FR')}</span>
                <span className='meta'>
                  {d.isPublic ? <Globe size={14} /> : <Lock size={14} />}
                  {d.isPublic ? 'Public' : 'Privé'}
                  {(d.event || d.community || d.convention) && (
                    <> · {d.event?.title || d.community?.name || d.convention?.title}</>
                  )}
                </span>
              </div>
              <div className='actions-row'>
                <button className='btn btn-ghost btn-icon' title='Aperçu' onClick={() => openPreview(d)}>
                  <Eye size={16} />
                </button>
                <button className='btn btn-ghost btn-icon' title='Télécharger' onClick={() => download(d)}>
                  <Download size={16} />
                </button>
                <button className='btn btn-ghost btn-icon' title={d.archived ? 'Restaurer' : 'Archiver'} onClick={() => toggleArchive(d)}>
                  {d.archived ? <ArchiveRestore size={16} /> : <Archive size={16} />}
                </button>
                <button className='btn btn-danger btn-icon' title='Supprimer' onClick={() => remove(d)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>

      {preview && <DocPreview doc={preview.doc} src={preview.src} onClose={closePreview} />}
    </main>
  );
}