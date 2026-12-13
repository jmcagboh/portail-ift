import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className='container notfound'>
      <Compass size={44} />
      <div className='notfound-code'>404</div>
      <h2>Cette page est introuvable</h2>
      <p className='muted'>L’adresse n’existe pas ou a changé. Retournez à l’accueil pour continuer.</p>
      <Link to='/' className='btn btn-primary btn-icon'><ArrowLeft size={16} /> Retour à l’accueil</Link>
    </main>
  );
}