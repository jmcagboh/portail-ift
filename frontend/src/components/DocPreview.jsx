import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Download } from 'lucide-react';

export default function DocPreview({ doc, src, downloadHref, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const mime = doc.mimeType;
  const kind = mime.startsWith('image/')
    ? 'image'
    : mime === 'application/pdf'
      ? 'pdf'
      : mime.startsWith('video/')
        ? 'video'
        : 'other';

  return createPortal(
    <div className='preview-back' onClick={onClose}>
      <div className='preview-box' onClick={(e) => e.stopPropagation()}>
        <div className='preview-head'>
          <strong>{doc.title}</strong>
          <div className='actions-row'>
            {downloadHref && (
              <a className='btn btn-ghost btn-icon' href={downloadHref} rel='noreferrer'>
                <Download size={16} /> Télécharger
              </a>
            )}
            <button type='button' className='icon-btn' onClick={onClose} aria-label='Fermer'><X size={18} /></button>
          </div>
        </div>
        <div className='preview-body'>
          {kind === 'image' && <img src={src} alt={doc.title} />}
          {kind === 'pdf' && <iframe src={src} title={doc.title} />}
          {kind === 'video' && <video src={src} controls />}
          {kind === 'other' && (
            <p className='muted'>Aperçu indisponible pour ce format (Word, Excel ou PowerPoint). Téléchargez le fichier pour l’ouvrir.</p>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}