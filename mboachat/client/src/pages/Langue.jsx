import { api } from '../api';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import { useSession } from '../session';
import Entete from '../components/Entete';
import Icon from '../components/Icon';
import { LANGUES } from '../traductions';

export default function Langue() {
  const { t, langue, changerLangue } = useLangue();
  const utilisateur = useProtege();
  const { memoriser } = useSession();

  const choisir = async (code) => {
    changerLangue(code);
    if (!utilisateur) return;
    memoriser({ ...utilisateur, langue: code });
    try {
      await api('/moi', { methode: 'PATCH', corps: { langue: code } });
    } catch {
      /* la langue reste appliquée localement */
    }
  };

  return (
    <div className="ecran sous-ecran">
      <Entete titre={t('langue')} retour="/vous" />
      <p className="sous-ecran-note">{t('choisirLangue')}</p>

      <div className="liste-options">
        {LANGUES.map((item) => (
          <button
            type="button"
            key={item.code}
            className={`langue-ligne ${item.code === langue ? 'langue-active' : ''}`}
            onClick={() => choisir(item.code)}
            aria-pressed={item.code === langue}
          >
            <span className="langue-texte">
              <span className="langue-natif">{item.natif}</span>
              <span className="langue-fr">{item.fr}</span>
            </span>
            {item.code === langue ? <Icon nom="check" taille={20} /> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
