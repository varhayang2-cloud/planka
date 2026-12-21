import { useState } from 'react';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import Entete from '../components/Entete';
import { Bascule } from '../components/Controles';

const CLE = 'mboachat.confidentialite';
const DEFAUT = {
  derniereConnexion: 'tous',
  photoProfil: 'contacts',
  accusesLecture: true,
  statuts: 'tous',
};

function lire() {
  try {
    return { ...DEFAUT, ...JSON.parse(localStorage.getItem(CLE) || '{}') };
  } catch {
    return DEFAUT;
  }
}

export default function Confidentialite() {
  const { t } = useLangue();
  useProtege();
  const [preferences, setPreferences] = useState(lire);

  const modifier = (cle, valeur) => {
    const suivantes = { ...preferences, [cle]: valeur };
    setPreferences(suivantes);
    localStorage.setItem(CLE, JSON.stringify(suivantes));
  };

  const choix = [
    { valeur: 'tous', libelle: t('toutLeMonde') },
    { valeur: 'contacts', libelle: t('mesContacts') },
    { valeur: 'personne', libelle: t('personne') },
  ];

  const segment = (cle) => (
    <div className="segments" role="group">
      {choix.map((option) => (
        <button
          type="button"
          key={option.valeur}
          className={`segment ${preferences[cle] === option.valeur ? 'segment-actif' : ''}`}
          onClick={() => modifier(cle, option.valeur)}
          aria-pressed={preferences[cle] === option.valeur}
        >
          {option.libelle}
        </button>
      ))}
    </div>
  );

  return (
    <div className="ecran sous-ecran">
      <Entete titre={t('confidentialite')} retour="/vous" />

      <section className="bloc-reglages">
        <p className="reglage-titre">{t('derniereConnexion')}</p>
        {segment('derniereConnexion')}
      </section>

      <section className="bloc-reglages">
        <p className="reglage-titre">{t('photoProfil')}</p>
        {segment('photoProfil')}
      </section>

      <section className="bloc-reglages">
        <p className="reglage-titre">{t('statuts')}</p>
        {segment('statuts')}
      </section>

      <section className="bloc-reglages reglage-ligne">
        <span className="reglage-titre">{t('accusesLecture')}</span>
        <Bascule
          actif={preferences.accusesLecture}
          onChange={(valeur) => modifier('accusesLecture', valeur)}
          libelle={t('accusesLecture')}
        />
      </section>
    </div>
  );
}
