import { NavLink, Outlet } from 'react-router-dom';
import { useLangue } from '../i18n';
import Icon from './Icon';

const ONGLETS = [
  { chemin: '/discussions', cle: 'discussions', icone: 'message' },
  { chemin: '/actus', cle: 'actus', icone: 'actus' },
  { chemin: '/appels', cle: 'appels', icone: 'phone' },
  { chemin: '/vous', cle: 'vous', icone: 'user' },
];

export default function Layout() {
  const { t } = useLangue();

  return (
    <>
      <main className="contenu-onglets">
        <Outlet />
      </main>
      <nav className="onglets" aria-label="Navigation">
        {ONGLETS.map((onglet) => (
          <NavLink
            key={onglet.chemin}
            to={onglet.chemin}
            className={({ isActive }) => `onglet ${isActive ? 'actif' : ''}`}
          >
            <Icon nom={onglet.icone} taille={23} />
            <span>{t(onglet.cle)}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
