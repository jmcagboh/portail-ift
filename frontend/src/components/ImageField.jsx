import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';

const MAX_SIDE = 1200;

function compress(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('compression'))), 'image/webp', 0.85);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('lecture'));
    };
    img.src = url;
  });
}

export default function ImageField({ label = 'Image (facultatif)', value, onChange }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const input = useRef(null);

  useEffect(() => {
    if (!value) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Choisissez une image (JPG, PNG ou WebP)');
      return;
    }
    try {
      const blob = await compress(file);
      if (blob.size > 3 * 1024 * 1024) {
        setError('Image trop lourde, choisissez-en une plus petite');
        return;
      }
      onChange(blob);
    } catch {
      setError('Image illisible');
    }
  };

  return (
    <div className='field'>
      <label>{label}</label>
      {preview ? (
        <div className='img-preview'>
          <img src={preview} alt='' />
          <button type='button' className='btn btn-danger btn-icon' onClick={() => onChange(null)}>
            <X size={16} /> Retirer l’image
          </button>
        </div>
      ) : (
        <label className='img-drop'>
          <ImagePlus size={20} /> Choisir une image
          <input ref={input} type='file' accept='image/jpeg,image/png,image/webp' onChange={pick} hidden />
        </label>
      )}
      {error && <p className='error'>{error}</p>}
    </div>
  );
}