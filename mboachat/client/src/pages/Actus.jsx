import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { depuis, formaterDateComplete } from '../format';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import { Avatar } from '../components/Avatar';
import Entete from '../components/Entete';
import Feuille from '../components/Feuille';
import Icon from '../components/Icon';

const TYPES_AJOUT = [
  { cle: 'photo', icone: 'image' },
  { cle: 'video', icone: 'video' },
  { cle: 'musique', icone: 'music' },
  { cle: 'texte', icone: 'message' },
];

function ContenuStatut({ statut, t }) {
  if (statut.fichier && statut.type === 'photo') {
    return <img className="statut-image" src={statut.fichier} alt={statut.contenu || ''} />;
  }
  if (statut.fichier && statut.type === 'video') {
    return <video className="statut-video" src={statut.fichier} controls playsInline />;
  }
  if (statut.fichier && statut.type === 'musique') {
    return (
      <span className="statut-musique">
        <Icon nom="music" taille={26} />
        <audio src={statut.fichier} controls />
      </span>
    );
  }
  return <p className="statut-texte">{statut.contenu || t('aucunStatut')}</p>;
}

export default function Actus() {
  const { t, locale } = useLangue();
  const utilisateur = useProtege();
  const [parametres, setParametres] = useSearchParams();

  const [statuts, setStatuts] = useState({ miens: [], recents: [], vus: [] });
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const [texteOuvert, setTexteOuvert] = useState(false);
  const [texte, setTexte] = useState('');
  const [visionneuse, setVisionneuse] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const refPhoto = useRef(null);
  const refVideo = useRef(null);
  const refMusique = useRef(null);

  const charger = useCallback(async () => {
    try {
      setStatuts(await api('/statuts'));
    } catch {
      /* liste inchangée */
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  useEffect(() => {
    if (parametres.get('ajouter') === 'photo') {
      setParametres({}, { replace: true });
      setAjoutOuvert(true);
      refPhoto.current?.click();
    }
  }, [parametres, setParametres]);

  const publier = async (type, fichier) => {
    const formulaire = new FormData();
    formulaire.append('type', type);
    if (type === 'texte') formulaire.append('contenu', texte.trim());
    if (fichier) formulaire.append('fichier', fichier);

    setEnvoi(true);
    try {
      await api('/statuts', { methode: 'POST', formulaire });
      await charger();
      setAjoutOuvert(false);
      setTexteOuvert(false);
      setTexte('');
    } catch {
      /* statut non publié */
    }
    setEnvoi(false);
  };

  const choisir = (cle) => {
    if (cle === 'texte') {
      setTexteOuvert(true);
      return;
    }
    const refs = { photo: refPhoto, video: refVideo, musique: refMusique };
    refs[cle]?.current?.click();
  };

  const ouvrir = async (statut) => {
    setVisionneuse(statut);
    if (!statut.vu) {
      try {
        await api(`/statuts/${statut.id}/vu`, { methode: 'POST' });
        await charger();
      } catch {
        /* marquage ignoré */
      }
    }
  };

  const ligne = (statut) => (
    <button type="button" key={statut.id} className="statut-ligne" onClick={() => ouvrir(statut)}>
      <Avatar nom={statut.nom} photo={statut.photo} taille={50} anneau vu={Boolean(statut.vu)} />
      <span className="statut-ligne-texte">
        <span className="statut-ligne-nom">{statut.nom}</span>
        <span className="statut-ligne-detail">
          {depuis(statut.cree_le, locale, t)} · {t(statut.type)}
        </span>
      </span>
      <span className="statut-ligne-icone">
        <Icon
          nom={statut.type === 'photo' ? 'image' : statut.type === 'video' ? 'video' : statut.type === 'musique' ? 'music' : 'message'}
          taille={18}
        />
      </span>
    </button>
  );

  return (
    <div className="ecran onglet-ecran">
      <Entete titre={t('actus')} discret />

      <section className="carte-mon-statut">
        <span className="statut-avatar">
          <Avatar nom={utilisateur?.nom} photo={utilisateur?.photo} taille={58} />
          <span className="statut-badge">
            <Icon nom="plus" taille={11} epaisseur={2.4} />
          </span>
        </span>
        <span className="carte-mon-statut-texte">
          <span className="carte-mon-statut-titre">{t('monStatut')}</span>
          <span className="carte-mon-statut-detail">{t('disparait24')}</span>
        </span>
        <button type="button" className="btn-petit-or" onClick={() => setAjoutOuvert(true)}>
          {t('ajouter')}
        </button>
      </section>

      {statuts.miens.length > 0 ? (
        <section className="bloc-statuts">
          <h2 className="section-titre">{t('monStatut')}</h2>
          {statuts.miens.map((statut) => ligne({ ...statut, nom: t('monStatut'), vu: true }))}
        </section>
      ) : null}

      <section className="bloc-statuts">
        <h2 className="section-titre">{t('statutsRecents')}</h2>
        {statuts.recents.length > 0 ? (
          statuts.recents.map(ligne)
        ) : (
          <p className="liste-vide">{t('aucunStatut')}</p>
        )}
      </section>

      <section className="bloc-statuts">
        <h2 className="section-titre">{t('statutsVus')}</h2>
        {statuts.vus.length > 0 ? statuts.vus.map(ligne) : <p className="liste-vide">—</p>}
      </section>

      <input
        ref={refPhoto}
        type="file"
        accept="image/*"
        hidden
        onChange={(evenement) => {
          publier('photo', evenement.target.files?.[0]);
          evenement.target.value = '';
        }}
      />
      <input
        ref={refVideo}
        type="file"
        accept="video/*"
        hidden
        onChange={(evenement) => {
          publier('video', evenement.target.files?.[0]);
          evenement.target.value = '';
        }}
      />
      <input
        ref={refMusique}
        type="file"
        accept="audio/*"
        hidden
        onChange={(evenement) => {
          publier('musique', evenement.target.files?.[0]);
          evenement.target.value = '';
        }}
      />

      {ajoutOuvert ? (
        <Feuille titre={t('nouveauStatut')} onFermer={() => setAjoutOuvert(false)}>
          <div className="grille-ajout">
            {TYPES_AJOUT.map((type) => (
              <button
                type="button"
                key={type.cle}
                className="grille-ajout-item"
                onClick={() => {
                  setAjoutOuvert(false);
                  choisir(type.cle);
                }}
              >
                <span className="menu-fichiers-icone">
                  <Icon nom={type.icone} taille={22} />
                </span>
                <span className="menu-fichiers-libelle">{t(type.cle)}</span>
              </button>
            ))}
          </div>
          <p className="feuille-note">{t('disparait24')}</p>
        </Feuille>
      ) : null}

      {texteOuvert ? (
        <Feuille titre={t('nouveauStatut')} onFermer={() => setTexteOuvert(false)}>
          <textarea
            className="zone-texte"
            rows={4}
            placeholder={t('ecrireStatut')}
            value={texte}
            onChange={(evenement) => setTexte(evenement.target.value)}
          />
          <button
            type="button"
            className="btn-or"
            disabled={envoi || !texte.trim()}
            onClick={() => publier('texte')}
          >
            {t('publier')}
          </button>
        </Feuille>
      ) : null}

      {visionneuse ? (
        <div className="visionneuse" role="dialog" aria-modal="true">
          <header className="visionneuse-entete">
            <Avatar nom={visionneuse.nom} photo={visionneuse.photo} taille={38} />
            <span className="visionneuse-identite">
              <span className="visionneuse-nom">{visionneuse.nom}</span>
              <span className="visionneuse-date">
                {formaterDateComplete(visionneuse.cree_le, locale)}
              </span>
            </span>
            <button
              type="button"
              className="bouton-icone"
              onClick={() => setVisionneuse(null)}
              aria-label={t('annuler')}
            >
              <Icon nom="x" taille={22} />
            </button>
          </header>
          <div className="visionneuse-contenu">
            <ContenuStatut statut={visionneuse} t={t} />
          </div>
          <p className="visionneuse-note">{t('disparait24')}</p>
        </div>
      ) : null}
    </div>
  );
}
