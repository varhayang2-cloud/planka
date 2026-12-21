const CLE_SESSION = 'mboachat.utilisateur';

export function lireUtilisateur() {
  try {
    const brut = localStorage.getItem(CLE_SESSION);
    return brut ? JSON.parse(brut) : null;
  } catch {
    return null;
  }
}

export function enregistrerUtilisateur(utilisateur) {
  if (utilisateur) {
    localStorage.setItem(CLE_SESSION, JSON.stringify(utilisateur));
  } else {
    localStorage.removeItem(CLE_SESSION);
  }
}

export async function api(chemin, options = {}) {
  const { methode = 'GET', corps, formulaire } = options;
  const entetes = {};
  const utilisateur = lireUtilisateur();
  if (utilisateur?.id) entetes['x-utilisateur-id'] = String(utilisateur.id);

  let body;
  if (formulaire) {
    body = formulaire;
  } else if (corps !== undefined) {
    entetes['Content-Type'] = 'application/json';
    body = JSON.stringify(corps);
  }

  const reponse = await fetch(`/api${chemin}`, { method: methode, headers: entetes, body });
  const donnees = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    const erreur = new Error(donnees.erreur || 'erreur_reseau');
    erreur.statut = reponse.status;
    throw erreur;
  }
  return donnees;
}
