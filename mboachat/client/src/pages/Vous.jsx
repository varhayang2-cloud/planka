import { useNavigate } from 'react-router-dom';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import { Avatar } from '../components/Avatar';
import Entete from '../components/Entete';
import Icon from '../components/Icon';
import { Rangee } from '../components/Controles';

export default function Vous() {
  const { t, info } = useLangue();
  const utilisateur = useProtege();
  const naviguer = useNavigate();

  const options = [
    { cle: 'monCompte', icone: 'user', chemin: '/vous/compte' },
    { cle: 'confidentialite', icone: 'lock', chemin: '/vous/confidentialite' },
    { cle: 'notifications', icone: 'bell', chemin: '/vous/notifications' },
    { cle: 'langue', icone: 'globe', chemin: '/vous/langue', detail: info.natif },
    { cle: 'aide', icone: 'help', chemin: '/vous/aide' },
  ];

  return (
    <div className="ecran onglet-ecran">
      <Entete titre={t('vous')} discret />

      <section className="profil-carte">
        <Avatar nom={utilisateur?.nom} photo={utilisateur?.photo} taille={96} anneau vu={false} />
        <h2 className="profil-nom">{utilisateur?.nom || ''}</h2>
        <p className="profil-statut">{utilisateur?.statut || ''}</p>
        <span className="profil-numero">{utilisateur?.numero || ''}</span>
      </section>

      <div className="liste-options">
        {options.map((option) => (
          <Rangee
            key={option.cle}
            icone={<Icon nom={option.icone} taille={20} />}
            titre={t(option.cle)}
            detail={option.detail}
            onClick={() => naviguer(option.chemin)}
            droite={<Icon nom="chevronRight" taille={18} />}
          />
        ))}
      </div>
    </div>
  );
}
