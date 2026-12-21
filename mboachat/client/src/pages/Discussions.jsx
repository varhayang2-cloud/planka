import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { formaterDateListe } from '../format';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import { useSession } from '../session';
import { Avatar } from '../components/Avatar';
import Feuille from '../components/Feuille';
import Icon from '../components/Icon';
import { LogoMboa } from '../components/Logo';

export default function Discussions() {
  const { t, locale } = useLangue();
  const { utilisateur } = useSession();
  const naviguer = useNavigate();
  useProtege();

  const [discussions, setDiscussions] = useState([]);
  const [statuts, setStatuts] = useState({ miens: [], recents: [], vus: [] });
  const [recherche, setRecherche] = useState('');
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [choixOuvert, setChoixOuvert] = useState(false);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!utilisateur) return undefined;
    let actif = true;

    Promise.all([api('/discussions'), api('/statuts')])
      .then(([liste, etats]) => {
        if (!actif) return;
        setDiscussions(liste.discussions);
        setStatuts(etats);
      })
      .catch(() => {})
      .finally(() => {
        if (actif) setChargement(false);
      });

    return () => {
      actif = false;
    };
  }, [utilisateur]);

  const filtrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    if (!terme) return discussions;
    return discussions.filter((discussion) =>
      `${discussion.nom} ${discussion.numero}`.toLowerCase().includes(terme),
    );
  }, [discussions, recherche]);

  const cercles = useMemo(() => {
    const vus = new Set();
    return [...statuts.recents, ...statuts.vus].filter((statut) => {
      if (vus.has(statut.contact_id)) return false;
      vus.add(statut.contact_id);
      return true;
    });
  }, [statuts]);

  const apercu = (discussion) => {
    if (!discussion.dernier_le) return '';
    if (discussion.dernier_type && discussion.dernier_type !== 'texte') {
      return `[${t(discussion.dernier_type)}] ${discussion.dernier_contenu || ''}`.trim();
    }
    return discussion.dernier_contenu || '';
  };

  return (
    <div className="ecran onglet-ecran">
      <header className="entete-accueil">
        <LogoMboa taille={34} compact />
        <div className="entete-actions">
          <button
            type="button"
            className="bouton-icone"
            onClick={() => naviguer('/actus?ajouter=photo')}
            aria-label={t('camera')}
          >
            <Icon nom="camera" />
          </button>
          <div className="menu-ancre">
            <button
              type="button"
              className="bouton-icone"
              onClick={() => setMenuOuvert((ouvert) => !ouvert)}
              aria-label={t('nouvelleDiscussion')}
              aria-expanded={menuOuvert}
            >
              <Icon nom="more" />
            </button>
            {menuOuvert ? (
              <div className="menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOuvert(false);
                    setChoixOuvert(true);
                  }}
                >
                  {t('nouvelleDiscussion')}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOuvert(false);
                    naviguer('/actus');
                  }}
                >
                  {t('actus')}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="barre-recherche">
        <Icon nom="search" taille={19} />
        <input
          type="search"
          placeholder={t('rechercher')}
          value={recherche}
          onChange={(evenement) => setRecherche(evenement.target.value)}
          aria-label={t('rechercher')}
        />
      </div>

      <section className="statuts-bande" aria-label={t('actus')}>
        <button type="button" className="statut-cercle" onClick={() => naviguer('/actus')}>
          <span className="statut-avatar">
            <Avatar
              nom={utilisateur?.nom}
              photo={utilisateur?.photo}
              taille={56}
              anneau={statuts.miens.length > 0}
              vu={false}
            />
            <span className="statut-badge">
              <Icon nom="plus" taille={11} epaisseur={2.4} />
            </span>
          </span>
          <span className="statut-nom">{t('monStatut')}</span>
        </button>

        {cercles.map((statut) => (
          <button
            type="button"
            key={statut.id}
            className="statut-cercle"
            onClick={() => naviguer('/actus')}
          >
            <span className="statut-avatar">
              <Avatar
                nom={statut.nom}
                photo={statut.photo}
                taille={56}
                anneau
                vu={Boolean(statut.vu)}
              />
            </span>
            <span className="statut-nom">{statut.nom}</span>
          </button>
        ))}
      </section>

      <section className="liste-discussions">
        {filtrees.map((discussion) => (
          <button
            type="button"
            key={discussion.id}
            className="discussion-ligne"
            onClick={() => naviguer(`/discussions/${discussion.id}`)}
          >
            <Avatar nom={discussion.nom} photo={discussion.photo} taille={52} />
            <span className="discussion-texte">
              <span className="discussion-nom">{discussion.nom}</span>
              <span className="discussion-apercu">{apercu(discussion)}</span>
            </span>
            <span className="discussion-droite">
              <span className="discussion-date">
                {formaterDateListe(discussion.dernier_le, locale, t)}
              </span>
              {discussion.non_lus > 0 ? (
                <span className="pastille">{discussion.non_lus}</span>
              ) : null}
            </span>
          </button>
        ))}
      </section>

      <button
        type="button"
        className="bouton-flottant"
        onClick={() => setChoixOuvert(true)}
        aria-label={t('nouvelleDiscussion')}
      >
        <Icon nom="plus" taille={26} epaisseur={2.2} />
      </button>

      {choixOuvert ? (
        <Feuille titre={t('nouvelleDiscussion')} onFermer={() => setChoixOuvert(false)}>
          <div className="liste-contacts">
            {discussions.map((discussion) => (
              <button
                type="button"
                key={discussion.id}
                className="contact-ligne"
                onClick={() => {
                  setChoixOuvert(false);
                  naviguer(`/discussions/${discussion.id}`);
                }}
              >
                <Avatar nom={discussion.nom} photo={discussion.photo} taille={44} />
                <span className="contact-texte">
                  <span className="contact-nom">{discussion.nom}</span>
                  <span className="contact-numero">{discussion.numero}</span>
                </span>
              </button>
            ))}
          </div>
        </Feuille>
      ) : null}
    </div>
  );
}
