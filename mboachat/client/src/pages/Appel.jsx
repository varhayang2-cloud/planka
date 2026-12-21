import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import { Avatar } from '../components/Avatar';
import Icon from '../components/Icon';

const TOUCHES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

export default function Appel() {
  const { contactId, type } = useParams();
  const { t } = useLangue();
  useProtege();
  const naviguer = useNavigate();

  const [contact, setContact] = useState(null);
  const [secondes, setSecondes] = useState(0);
  const [micro, setMicro] = useState(true);
  const [camera, setCamera] = useState(type === 'video');
  const [hautParleur, setHautParleur] = useState(false);
  const [clavier, setClavier] = useState(false);
  const [raccroche, setRaccroche] = useState(false);

  const video = type === 'video';

  useEffect(() => {
    api(`/discussions/${contactId}`)
      .then((donnees) => setContact(donnees.contact))
      .catch(() => naviguer('/appels', { replace: true }));
  }, [contactId, naviguer]);

  useEffect(() => {
    const minuteur = setInterval(() => setSecondes((valeur) => valeur + 1), 1000);
    return () => clearInterval(minuteur);
  }, []);

  const minutes = String(Math.floor(secondes / 60)).padStart(2, '0');
  const restantes = String(secondes % 60).padStart(2, '0');

  const raccrocher = async () => {
    if (raccroche) return;
    setRaccroche(true);
    try {
      await api('/appels', {
        methode: 'POST',
        corps: {
          contact_id: Number(contactId),
          type: video ? 'video' : 'audio',
          sens: 'sortant',
          manque: 0,
          duree: secondes,
        },
      });
    } catch {
      /* appel non enregistré */
    }
    naviguer('/appels', { replace: true });
  };

  return (
    <div className={`ecran appel ${video ? 'appel-video-ecran' : 'appel-audio-ecran'}`}>
      {video ? (
        <div className="appel-video">
          <div className="appel-video-fond" aria-hidden="true">
            <Avatar nom={contact?.nom} photo={contact?.photo} taille={140} />
          </div>
          <div className="appel-soi">
            <Icon nom="video" taille={20} />
            <span>{contact?.nom || ''}</span>
          </div>
        </div>
      ) : (
        <div className="appel-audio">
          <span className="appel-cercle-or">
            <Avatar nom={contact?.nom} photo={contact?.photo} taille={188} />
          </span>
        </div>
      )}

      <div className="appel-infos">
        <h1 className="appel-nom-titre">{contact?.nom || ''}</h1>
        <p className="appel-chrono">
          {video ? t('enAppel') : t('appelAudio')} {minutes} min {restantes} s
        </p>
      </div>

      <div className="appel-commandes">
        <button
          type="button"
          className={`commande ${micro ? '' : 'commande-eteinte'}`}
          onClick={() => setMicro((valeur) => !valeur)}
          aria-pressed={!micro}
        >
          <Icon nom={micro ? 'mic' : 'mic'} taille={22} />
          <span>{t('micro')}</span>
        </button>

        <button
          type="button"
          className={`commande ${camera ? '' : 'commande-eteinte'}`}
          onClick={() => setCamera((valeur) => !valeur)}
          aria-pressed={!camera}
        >
          <Icon nom={camera ? 'video' : 'video'} taille={22} />
          <span>{t('camera')}</span>
        </button>

        <button
          type="button"
          className={`commande ${hautParleur ? 'commande-active' : ''}`}
          onClick={() => setHautParleur((valeur) => !valeur)}
          aria-pressed={hautParleur}
        >
          <Icon nom="speaker" taille={22} />
          <span>{t('hautParleur')}</span>
        </button>

        <button
          type="button"
          className={`commande ${clavier ? 'commande-active' : ''}`}
          onClick={() => setClavier((valeur) => !valeur)}
          aria-pressed={clavier}
        >
          <Icon nom="keypad" taille={22} />
          <span>{t('clavier')}</span>
        </button>
      </div>

      <button type="button" className="bouton-raccrocher" onClick={raccrocher}>
        <Icon nom="phoneOff" taille={26} />
        <span>{t('raccrocher')}</span>
      </button>

      {clavier ? (
        <div className="pave-numerique">
          <div className="pave-grille">
            {TOUCHES.map((touche) => (
              <button type="button" key={touche} className="pave-touche" onClick={() => {}}>
                {touche}
              </button>
            ))}
          </div>
          <button type="button" className="btn-lien" onClick={() => setClavier(false)}>
            {t('annuler')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
