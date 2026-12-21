import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLangue } from '../i18n';
import { useSession } from '../session';
import { DrapeauCameroun } from '../components/Logo';
import Icon from '../components/Icon';

export default function Connexion() {
  const { t } = useLangue();
  const { connexion } = useSession();
  const naviguer = useNavigate();
  const [numero, setNumero] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const valider = async (evenement) => {
    evenement.preventDefault();
    const chiffres = numero.replace(/\D/g, '').replace(/^237/, '');
    if (chiffres.length < 8) {
      setErreur(t('numeroInvalide'));
      return;
    }
    setErreur('');
    setEnvoi(true);
    try {
      await connexion(`+237${chiffres}`);
      naviguer('/discussions', { replace: true });
    } catch {
      setErreur(t('numeroInvalide'));
      setEnvoi(false);
    }
  };

  return (
    <div className="ecran connexion">
      <button
        type="button"
        className="bouton-rond connexion-retour"
        onClick={() => naviguer('/')}
        aria-label={t('retour')}
      >
        <Icon nom="chevronLeft" taille={24} />
      </button>

      <div className="connexion-entete">
        <h1 className="connexion-titre">{t('bienvenue')}</h1>
        <span className="filet-or" aria-hidden="true" />
      </div>

      <form className="connexion-formulaire" onSubmit={valider}>
        <label className="etiquette" htmlFor="numero">
          {t('numeroTelephone')}
        </label>

        <div className={`champ-tel ${erreur ? 'champ-erreur' : ''}`}>
          <span className="champ-tel-pays">
            <DrapeauCameroun taille={24} />
            <span className="champ-tel-indicatif">+237</span>
          </span>
          <input
            id="numero"
            className="champ-tel-saisie"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="6 77 12 34 56"
            value={numero}
            onChange={(evenement) => {
              setNumero(evenement.target.value);
              if (erreur) setErreur('');
            }}
          />
        </div>

        {erreur ? <p className="message-erreur">{erreur}</p> : null}

        <button type="submit" className="btn-or" disabled={envoi}>
          {t('seConnecter')}
        </button>
      </form>
    </div>
  );
}
