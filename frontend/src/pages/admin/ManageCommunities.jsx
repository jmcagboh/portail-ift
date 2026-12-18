import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { imageUrl, uploadImage } from '../../api/images';
import ImageField from '../../components/ImageField';
import { useToast } from '../../components/Toast';

export default function ManageCommunities() {
  const toast = useToast();
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/communities').then((res) => setList(res.data));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const imageId = image ? await uploadImage(image) : undefined;
      await api.post('/communities', { name, description, imageId });
      toast.success('Communauté ajoutée');
      setName('');
      setDescription('');
      setImage(null);
      load();
    } catch {
      setError('Ajout impossible : le nom existe peut-être déjà');
    }
    setBusy(false);
  };

  const remove = async (id) => {
    await api.delete(`/communities/${id}`);
    load();
  };

  return (
    <main className='container page'>
      <h1 className='page-title'>Gérer les communautés</h1>
      <p className='page-sub'>Ajoutez ou supprimez les communautés tech partenaires. Le logo ou la photo est facultatif.</p>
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
          <ImageField label='Logo ou photo (facultatif)' value={image} onChange={setImage} />
          {error && <p className='error'>{error}</p>}
          <button type='submit' className='btn btn-primary btn-icon' disabled={busy}>
            <Plus size={16} /> {busy ? 'Envoi...' : 'Ajouter'}
          </button>
        </form>

        <section className='card card-pad'>
          <h3>Communautés ({list.length})</h3>
          {list.map((c) => (
            <div key={c.id} className='row'>
              <div className='row-with-thumb'>
                <span className='thumb-sm'>
                  {c.imageId ? <img src={imageUrl(c.imageId)} alt='' /> : c.name.charAt(0).toUpperCase()}
                </span>
                <div className='row-main'>
                  <strong>{c.name}</strong>
                  <span className='muted'>{c.description}</span>
                </div>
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