import { useState } from 'react';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import Entete from '../components/Entete';
import { Bascule } from '../components/Controles';

const CLE = 'mboachat.notifications';
const DEFAUT = { messages: true, appels: true, statuts: true, son: true };

function lire() {
  try {
    return { ...DEFAUT, ...JSON.parse(localStorage.getItem(CLE) || '{}') };
  } catch {
    return DEFAUT;
  }
}

export default function Notifications() {
  const { t } = useLangue();
  useProtege();
  const [preferences, setPreferences] = useState(lire);

  const modifier = (cle, valeur) => {
    const suivantes = { ...preferences, [cle]: valeur };
    setPreferences(suivantes);
    localStorage.setItem(CLE, JSON.stringify(suivantes));
  };

  const lignes = [
    { cle: 'messages', libelle: t('messages') },
    { cle: 'appels', libelle: t('appels') },
    { cle: 'statuts', libelle: t('actus') },
    { cle: 'son', libelle: t('son') },
  ];

  return (
    <div className="ecran sous-ecran">
      <Entete titre={t('notifications')} retour="/vous" />

      <div className="liste-options">
        {lignes.map((ligne) => (
          <div className="rangee reglage-ligne" key={ligne.cle}>
            <span className="rangee-texte">
              <span className="rangee-titre">{ligne.libelle}</span>
            </span>
            <Bascule
              actif={preferences[ligne.cle]}
              onChange={(valeur) => modifier(ligne.cle, valeur)}
              libelle={ligne.libelle}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
