import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className='footer'>
      <div className='container footer-inner'>
        <div className='footer-brand'>
          <img src='/favicon.svg' alt='' className='brand-logo' />
          <div>
            <strong>Portail des communautés</strong>
            <span>Institut français du Togo · Lomé</span>
          </div>
        </div>
        <nav className='footer-links'>
          <Link to='/communautes'>Communautés</Link>
          <Link to='/evenements'>Événements</Link>
          <Link to='/comptes-rendus'>Comptes rendus</Link>
          <Link to='/conventions'>Conventions</Link>
          <Link to='/archives'>Archives</Link>
          <Link to='/suggestions'>Suggestions</Link>
        </nav>
        <p className='footer-credit'>
          © 2026 · Projet réalisé pour le Hackathon IFT, Les Pros de la Tech × Notion Fest.
        </p>
      </div>
    </footer>
  );
}