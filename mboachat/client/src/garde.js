import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from './session';

export function useProtege() {
  const { utilisateur } = useSession();
  const naviguer = useNavigate();

  useEffect(() => {
    if (!utilisateur) naviguer('/connexion', { replace: true });
  }, [utilisateur, naviguer]);

  return utilisateur;
}
