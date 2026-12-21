import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Accueil from './pages/Accueil';
import Connexion from './pages/Connexion';
import Discussions from './pages/Discussions';
import Discussion from './pages/Discussion';
import Actus from './pages/Actus';
import Appels from './pages/Appels';
import Appel from './pages/Appel';
import Vous from './pages/Vous';
import Langue from './pages/Langue';
import Compte from './pages/Compte';
import Confidentialite from './pages/Confidentialite';
import Notifications from './pages/Notifications';
import Aide from './pages/Aide';

export default function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/connexion" element={<Connexion />} />

        <Route element={<Layout />}>
          <Route path="/discussions" element={<Discussions />} />
          <Route path="/actus" element={<Actus />} />
          <Route path="/appels" element={<Appels />} />
          <Route path="/vous" element={<Vous />} />
        </Route>

        <Route path="/discussions/:contactId" element={<Discussion />} />
        <Route path="/appel/:contactId/:type" element={<Appel />} />

        <Route path="/vous/langue" element={<Langue />} />
        <Route path="/vous/compte" element={<Compte />} />
        <Route path="/vous/confidentialite" element={<Confidentialite />} />
        <Route path="/vous/notifications" element={<Notifications />} />
        <Route path="/vous/aide" element={<Aide />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
