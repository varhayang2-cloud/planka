import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api, enregistrerUtilisateur, lireUtilisateur } from './api';
import { useLangue } from './i18n';

const ContexteSession = createContext(null);

export function SessionProvider({ children }) {
  const { changerLangue } = useLangue();
  const [utilisateur, setUtilisateur] = useState(() => lireUtilisateur());

  const memoriser = useCallback((suivant) => {
    enregistrerUtilisateur(suivant);
    setUtilisateur(suivant);
  }, []);

  const connexion = useCallback(
    async (numero) => {
      const { utilisateur: connecte } = await api('/utilisateurs/connexion', {
        methode: 'POST',
        corps: { numero },
      });
      memoriser(connecte);
      changerLangue(connecte.langue || 'fr');
      return connecte;
    },
    [changerLangue, memoriser],
  );

  const rafraichir = useCallback(async () => {
    try {
      const { utilisateur: frais } = await api('/moi');
      memoriser(frais);
      return frais;
    } catch {
      return null;
    }
  }, [memoriser]);

  const deconnexion = useCallback(() => memoriser(null), [memoriser]);

  const valeur = useMemo(
    () => ({ utilisateur, connexion, rafraichir, deconnexion, memoriser }),
    [utilisateur, connexion, rafraichir, deconnexion, memoriser],
  );

  return <ContexteSession.Provider value={valeur}>{children}</ContexteSession.Provider>;
}

export function useSession() {
  const contexte = useContext(ContexteSession);
  if (!contexte) throw new Error('useSession doit être utilisé dans SessionProvider');
  return contexte;
}
