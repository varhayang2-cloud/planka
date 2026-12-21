import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LANGUES, LOCALES, TRADUCTIONS } from './traductions';

const CLE_LANGUE = 'mboachat.langue';
const ContexteLangue = createContext(null);

export function LangueProvider({ children }) {
  const [langue, setLangue] = useState(() => localStorage.getItem(CLE_LANGUE) || 'fr');
  const info = LANGUES.find((item) => item.code === langue) || LANGUES[4];
  const dir = info.rtl ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = langue;
    document.documentElement.dir = dir;
  }, [langue, dir]);

  const valeur = useMemo(
    () => ({
      langue,
      dir,
      info,
      locale: LOCALES[langue] || 'fr-FR',
      changerLangue: (code) => {
        localStorage.setItem(CLE_LANGUE, code);
        setLangue(code);
      },
      t: (cle) => TRADUCTIONS[langue]?.[cle] ?? TRADUCTIONS.fr[cle] ?? cle,
    }),
    [langue, dir, info],
  );

  return <ContexteLangue.Provider value={valeur}>{children}</ContexteLangue.Provider>;
}

export function useLangue() {
  const contexte = useContext(ContexteLangue);
  if (!contexte) throw new Error('useLangue doit être utilisé dans LangueProvider');
  return contexte;
}
