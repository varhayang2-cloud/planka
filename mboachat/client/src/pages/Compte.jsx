import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import { useSession } from '../session';
import { Avatar } from '../components/Avatar';
import Entete from '../components/Entete';
import Icon from '../components/Icon';

export default function Compte() {
  const { t } = useLangue();
  const utilisateur = useProtege();
  const { memoriser, deconnexion } = useSession();
  const naviguer = useNavigate();

  const [nom, setNom] = useState(utilisateur?.nom || '');
  const [statut, setStatut] = useState(utilisateur?.statut || '');
  const [photo, setPhoto] = useState(utilisateur?.photo || '');
  const [envoi, setEnvoi] = useState(false);
  const [enregistre, setEnregistre] = useState(false);
  const refPhoto = useRef(null);

  const enregistrer = async (evenement) => {
    evenement.preventDefault();
    const formulaire = new FormData();
    formulaire.append('nom', nom.trim());
    formulaire.append('statut', statut.trim());
    if (refPhoto.current?.files?.[0]) formulaire.append('photo', refPhoto.current.files[0]);

    setEnvoi(true);
    try {
      const { utilisateur: frais } = await api('/moi', { methode: 'PATCH', formulaire });
      memoriser(frais);
      setPhoto(frais.photo || '');
      setEnregistre(true);
    } catch {
      /* enregistrement échoué */
    }
    setEnvoi(false);
  };

  const quitter = () => {
    deconnexion();
    naviguer('/', { replace: true });
  };

  return (
    <div className="ecran sous-ecran">
      <Entete titre={t('monCompte')} retour="/vous" />

      <form className="formulaire-compte" onSubmit={enregistrer}>
        <div className="compte-photo">
          <Avatar nom={nom} photo={photo} taille={92} />
          <button type="button" className="btn-lien" onClick={() => refPhoto.current?.click()}>
            {t('photoProfil')}
          </button>
          <input ref={refPhoto} type="file" accept="image/*" hidden />
        </div>

        <label className="etiquette" htmlFor="compte-nom">
          {t('nom')}
        </label>
        <input
          id="compte-nom"
          className="champ"
          value={nom}
          onChange={(evenement) => {
            setNom(evenement.target.value);
            setEnregistre(false);
          }}
        />

        <label className="etiquette" htmlFor="compte-statut">
          {t('statut')}
        </label>
        <input
          id="compte-statut"
          className="champ"
          value={statut}
          onChange={(evenement) => {
            setStatut(evenement.target.value);
            setEnregistre(false);
          }}
        />

        <label className="etiquette" htmlFor="compte-numero">
          {t('numeroTelephone')}
        </label>
        <input
          id="compte-numero"
          className="champ champ-inactif"
          value={utilisateur?.numero || ''}
          readOnly
        />

        <button type="submit" className="btn-or" disabled={envoi}>
          {enregistre ? `${t('enregistrer')} ✓` : t('enregistrer')}
        </button>
      </form>

      <button type="button" className="rangee rangee-danger" onClick={quitter}>
        <span className="rangee-icone">
          <Icon nom="logout" taille={20} />
        </span>
        <span className="rangee-texte">
          <span className="rangee-titre">{t('seDeconnecter')}</span>
        </span>
      </button>
    </div>
  );
}
