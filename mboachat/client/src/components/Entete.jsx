import { useNavigate } from 'react-router-dom';
import { useLangue } from '../i18n';
import Icon from './Icon';

export default function Entete({ titre, retour, actions, discret = false }) {
  const { t } = useLangue();
  const naviguer = useNavigate();

  const revenir = () => {
    if (typeof retour === 'string') naviguer(retour);
    else naviguer(-1);
  };

  return (
    <header className={`entete ${discret ? 'entete-discret' : ''}`}>
      {retour ? (
        <button type="button" className="entete-bouton" onClick={revenir} aria-label={t('retour')}>
          <Icon nom="chevronLeft" taille={24} />
        </button>
      ) : (
        <span className="entete-bouton" aria-hidden="true" />
      )}
      <h1 className="entete-titre">{titre}</h1>
      {actions ? <div className="entete-actions">{actions}</div> : <span className="entete-bouton" />}
    </header>
  );
}
