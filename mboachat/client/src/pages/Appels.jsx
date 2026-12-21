import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { dureeTexte, formaterDateComplete } from '../format';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import { Avatar } from '../components/Avatar';
import Entete from '../components/Entete';
import Feuille from '../components/Feuille';
import Icon from '../components/Icon';

export default function Appels() {
  const { t, locale } = useLangue();
  useProtege();
  const naviguer = useNavigate();

  const [appels, setAppels] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [recherche, setRecherche] = useState('');
  const [tous, setTous] = useState(false);
  const [choixOuvert, setChoixOuvert] = useState(false);

  useEffect(() => {
    let actif = true;
    Promise.all([api('/appels'), api('/discussions')])
      .then(([historique, discussions]) => {
        if (!actif) return;
        setAppels(historique.appels);
        setContacts(discussions.discussions);
      })
      .catch(() => {});
    return () => {
      actif = false;
    };
  }, []);

  const filtres = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    if (!terme) return appels;
    return appels.filter((appel) => appel.nom.toLowerCase().includes(terme));
  }, [appels, recherche]);

  const affiches = tous ? filtres : filtres.slice(0, 5);

  const appeler = (contactId, type) => naviguer(`/appel/${contactId}/${type}`);

  return (
    <div className="ecran onglet-ecran">
      <Entete titre={t('appels')} discret />

      <div className="barre-recherche">
        <Icon nom="search" taille={19} />
        <input
          type="search"
          placeholder={t('rechercherAppel')}
          value={recherche}
          onChange={(evenement) => setRecherche(evenement.target.value)}
          aria-label={t('rechercherAppel')}
        />
      </div>

      <section className="appels-actions">
        <button type="button" className="appels-action" onClick={() => setChoixOuvert(true)}>
          <span className="appels-action-icone">
            <Icon nom="phone" taille={24} />
          </span>
          <span className="appels-action-titre">{t('appeler')}</span>
          <span className="appels-action-sous">{t('nouvelAppel')}</span>
        </button>

        <button
          type="button"
          className={`appels-action ${tous ? 'appels-action-active' : ''}`}
          onClick={() => setTous((valeur) => !valeur)}
          aria-pressed={tous}
        >
          <span className="appels-action-icone">
            <Icon nom="clock" taille={24} />
          </span>
          <span className="appels-action-titre">{t('historique')}</span>
          <span className="appels-action-sous">{t('tousLesAppels')}</span>
        </button>
      </section>

      <section className="liste-appels">
        {affiches.length === 0 ? <p className="liste-vide">{t('aucunAppel')}</p> : null}

        {affiches.map((appel) => (
          <div className="appel-ligne" key={appel.id}>
            <Avatar nom={appel.nom} photo={appel.photo} taille={48} />
            <div className="appel-texte">
              <span className="appel-nom">{appel.nom}</span>
              <span className={`appel-detail ${appel.manque ? 'appel-manque' : ''}`}>
                <Icon
                  nom={
                    appel.manque
                      ? 'phoneOff'
                      : appel.sens === 'sortant'
                        ? 'arrowUpRight'
                        : 'arrowDownLeft'
                  }
                  taille={14}
                />
                {t(appel.type)}
                {appel.manque ? ` · ${t('manque')}` : ` · ${dureeTexte(appel.duree)}`}
              </span>
              <span className="appel-date">{formaterDateComplete(appel.cree_le, locale)}</span>
            </div>
            <div className="appel-actions">
              <button
                type="button"
                className="bouton-appel"
                onClick={() => appeler(appel.contact_id, 'audio')}
                aria-label={t('appelAudio')}
              >
                <Icon nom="phone" taille={18} />
              </button>
              <button
                type="button"
                className="bouton-appel"
                onClick={() => appeler(appel.contact_id, 'video')}
                aria-label={t('appelVideo')}
              >
                <Icon nom="video" taille={18} />
              </button>
            </div>
          </div>
        ))}
      </section>

      {choixOuvert ? (
        <Feuille titre={t('nouvelAppel')} onFermer={() => setChoixOuvert(false)}>
          <div className="liste-contacts">
            {contacts.map((contact) => (
              <button
                type="button"
                key={contact.id}
                className="contact-ligne"
                onClick={() => {
                  setChoixOuvert(false);
                  appeler(contact.id, 'audio');
                }}
              >
                <Avatar nom={contact.nom} photo={contact.photo} taille={44} />
                <span className="contact-texte">
                  <span className="contact-nom">{contact.nom}</span>
                  <span className="contact-numero">{contact.numero}</span>
                </span>
                <span className="bouton-appel">
                  <Icon nom="phone" taille={18} />
                </span>
              </button>
            ))}
          </div>
        </Feuille>
      ) : null}
    </div>
  );
}
