import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { formaterHeure } from '../format';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import { Avatar } from '../components/Avatar';
import Icon from '../components/Icon';

function Bulle({ message, t, locale }) {
  const moi = message.expediteur === 'moi';

  return (
    <div className={`ligne-bulle ${moi ? 'a-moi' : 'a-contact'}`}>
      <div className={`bulle ${moi ? 'bulle-droite' : 'bulle-gauche'}`}>
        {message.type === 'texte' ? <p className="bulle-texte">{message.contenu}</p> : null}

        {message.type === 'photo' ? (
          <img className="bulle-image" src={message.fichier} alt={message.contenu || ''} />
        ) : null}

        {message.type === 'video' ? (
          <video className="bulle-video" src={message.fichier} controls playsInline />
        ) : null}

        {message.type === 'musique' || message.type === 'vocal' ? (
          <span className="bulle-audio">
            <Icon nom={message.type === 'vocal' ? 'mic' : 'music'} taille={18} />
            <audio src={message.fichier} controls />
          </span>
        ) : null}

        {message.type === 'document' ? (
          <a className="bulle-document" href={message.fichier} target="_blank" rel="noreferrer">
            <Icon nom="file" taille={20} />
            <span>{message.nom_fichier || t('document')}</span>
          </a>
        ) : null}

        <span className="bulle-heure">{formaterHeure(message.cree_le, locale)}</span>
      </div>
    </div>
  );
}

const PIECES = [
  { cle: 'galerie', icone: 'image', accept: 'image/*' },
  { cle: 'camera', icone: 'camera', accept: 'image/*', capture: true },
  { cle: 'document', icone: 'file', accept: '*/*' },
  { cle: 'musique', icone: 'music', accept: 'audio/*' },
];

export default function Discussion() {
  const { contactId } = useParams();
  const { t, locale } = useLangue();
  useProtege();
  const naviguer = useNavigate();

  const [contact, setContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [texte, setTexte] = useState('');
  const [menuFichiers, setMenuFichiers] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);

  const zoneMessages = useRef(null);
  const refGalerie = useRef(null);
  const refCamera = useRef(null);
  const refDocument = useRef(null);
  const refMusique = useRef(null);
  const enregistreur = useRef(null);
  const morceaux = useRef([]);

  const refs = {
    galerie: refGalerie,
    camera: refCamera,
    document: refDocument,
    musique: refMusique,
  };

  const charger = useCallback(async () => {
    try {
      const donnees = await api(`/discussions/${contactId}`);
      setContact(donnees.contact);
      setMessages(donnees.messages);
    } catch {
      naviguer('/discussions', { replace: true });
    }
  }, [contactId, naviguer]);

  useEffect(() => {
    charger();
  }, [charger]);

  useEffect(() => {
    const zone = zoneMessages.current;
    if (zone) zone.scrollTop = zone.scrollHeight;
  }, [messages.length]);

  const ajouterMessage = (message) => setMessages((liste) => [...liste, message]);

  const envoyerTexte = async (evenement) => {
    evenement.preventDefault();
    const valeur = texte.trim();
    if (!valeur || envoi) return;

    const formulaire = new FormData();
    formulaire.append('type', 'texte');
    formulaire.append('contenu', valeur);

    setEnvoi(true);
    try {
      const { message } = await api(`/discussions/${contactId}/messages`, {
        methode: 'POST',
        formulaire,
      });
      ajouterMessage(message);
      setTexte('');
    } catch {
      /* le message reste dans la barre de saisie */
    }
    setEnvoi(false);
  };

  const envoyerFichier = async (type, fichier) => {
    if (!fichier) return;
    const formulaire = new FormData();
    formulaire.append('type', type);
    formulaire.append('fichier', fichier);

    setMenuFichiers(false);
    setEnvoi(true);
    try {
      const { message } = await api(`/discussions/${contactId}/messages`, {
        methode: 'POST',
        formulaire,
      });
      ajouterMessage(message);
    } catch {
      /* envoi ignoré */
    }
    setEnvoi(false);
  };

  const basculerVocal = async () => {
    if (enregistrement) {
      enregistreur.current?.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return;

    try {
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(flux);
      morceaux.current = [];
      rec.ondataavailable = (evenement) => {
        if (evenement.data.size > 0) morceaux.current.push(evenement.data);
      };
      rec.onstop = async () => {
        flux.getTracks().forEach((piste) => piste.stop());
        setEnregistrement(false);
        const blob = new Blob(morceaux.current, { type: 'audio/webm' });
        if (blob.size > 0) {
          await envoyerFichier('vocal', new File([blob], 'vocal.webm', { type: 'audio/webm' }));
        }
      };
      enregistreur.current = rec;
      rec.start();
      setEnregistrement(true);
    } catch {
      setEnregistrement(false);
    }
  };

  return (
    <div className="ecran ecran-discussion">
      <header className="entete entete-discussion">
        <button
          type="button"
          className="entete-bouton"
          onClick={() => naviguer('/discussions')}
          aria-label={t('retour')}
        >
          <Icon nom="chevronLeft" taille={24} />
        </button>

        <div className="discussion-identite">
          <Avatar nom={contact?.nom} photo={contact?.photo} taille={40} />
          <span className="discussion-identite-texte">
            <span className="discussion-titre">{contact?.nom || ''}</span>
            <span className="discussion-etat">
              <span className="point-en-ligne" aria-hidden="true" />
              {t('enLigne')}
            </span>
          </span>
        </div>

        <div className="entete-actions">
          <button
            type="button"
            className="bouton-icone"
            onClick={() => naviguer(`/appel/${contactId}/audio`)}
            aria-label={t('appelAudio')}
          >
            <Icon nom="phone" taille={21} />
          </button>
          <button
            type="button"
            className="bouton-icone"
            onClick={() => naviguer(`/appel/${contactId}/video`)}
            aria-label={t('appelVideo')}
          >
            <Icon nom="video" taille={21} />
          </button>
        </div>
      </header>

      <div className="fil-messages" ref={zoneMessages}>
        <div className="jour-separateur">{t('aujourdhui')}</div>
        {messages.map((message) => (
          <Bulle key={message.id} message={message} t={t} locale={locale} />
        ))}
      </div>

      <div className="zone-saisie">
        {menuFichiers ? (
          <div className="menu-fichiers">
            {PIECES.map((piece) => (
              <button
                type="button"
                key={piece.cle}
                className="menu-fichiers-item"
                onClick={() => refs[piece.cle].current?.click()}
              >
                <span className="menu-fichiers-icone">
                  <Icon nom={piece.icone} taille={22} />
                </span>
                <span className="menu-fichiers-libelle">{t(piece.cle)}</span>
              </button>
            ))}
          </div>
        ) : null}

        <form className="barre-saisie" onSubmit={envoyerTexte}>
          <button
            type="button"
            className={`bouton-icone ${menuFichiers ? 'actif' : ''}`}
            onClick={() => setMenuFichiers((ouvert) => !ouvert)}
            aria-label={t('joindre')}
            aria-expanded={menuFichiers}
          >
            <Icon nom="paperclip" taille={21} />
          </button>

          <input
            className="saisie"
            type="text"
            placeholder={t('message')}
            value={texte}
            onChange={(evenement) => setTexte(evenement.target.value)}
            aria-label={t('message')}
          />

          {texte.trim() ? (
            <button type="submit" className="bouton-envoi" aria-label={t('envoyer')} disabled={envoi}>
              <Icon nom="send" taille={19} />
            </button>
          ) : (
            <button
              type="button"
              className={`bouton-icone ${enregistrement ? 'actif' : ''}`}
              onClick={basculerVocal}
              aria-label={t('vocal')}
            >
              <Icon nom={enregistrement ? 'x' : 'mic'} taille={21} />
            </button>
          )}
        </form>

        <input
          ref={refGalerie}
          type="file"
          accept="image/*"
          hidden
          onChange={(evenement) => envoyerFichier('photo', evenement.target.files?.[0])}
        />
        <input
          ref={refCamera}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(evenement) => envoyerFichier('photo', evenement.target.files?.[0])}
        />
        <input
          ref={refDocument}
          type="file"
          hidden
          onChange={(evenement) => envoyerFichier('document', evenement.target.files?.[0])}
        />
        <input
          ref={refMusique}
          type="file"
          accept="audio/*"
          hidden
          onChange={(evenement) => envoyerFichier('musique', evenement.target.files?.[0])}
        />
      </div>
    </div>
  );
}
