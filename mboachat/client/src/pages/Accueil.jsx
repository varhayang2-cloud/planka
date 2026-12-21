import { useNavigate } from 'react-router-dom';
import { useLangue } from '../i18n';
import { useSession } from '../session';
import { GlobeDore, LogoMboa } from '../components/Logo';

export default function Accueil() {
  const { t } = useLangue();
  const { utilisateur } = useSession();
  const naviguer = useNavigate();

  const continuer = () => naviguer(utilisateur ? '/discussions' : '/connexion');

  return (
    <div className="ecran accueil">
      <div className="accueil-halo" aria-hidden="true" />

      <header className="accueil-entete">
        <LogoMboa taille={46} />
        <p className="accueil-slogan">{t('slogan')}</p>
      </header>

      <div className="accueil-centre">
        <h1 className="accueil-titre">{t('accueilSousTitre')}</h1>
        <GlobeDore />
      </div>

      <div className="accueil-pied">
        <button type="button" className="btn-or" onClick={continuer}>
          {t('seConnecter')}
        </button>
      </div>
    </div>
  );
}
