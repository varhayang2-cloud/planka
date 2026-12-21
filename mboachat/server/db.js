const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DOSSIER = process.env.DONNEES_DIR || path.join(__dirname, 'donnees');
const DOSSIER_FICHIERS = path.join(DOSSIER, 'fichiers');

fs.mkdirSync(DOSSIER_FICHIERS, { recursive: true });

const db = new Database(path.join(DOSSIER, 'mboachat.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS utilisateurs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero TEXT NOT NULL UNIQUE,
    nom TEXT NOT NULL,
    statut TEXT DEFAULT '',
    photo TEXT,
    langue TEXT DEFAULT 'fr',
    est_contact INTEGER NOT NULL DEFAULT 0,
    cree_le TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    utilisateur_id INTEGER NOT NULL,
    contact_id INTEGER NOT NULL,
    expediteur TEXT NOT NULL DEFAULT 'moi',
    type TEXT NOT NULL DEFAULT 'texte',
    contenu TEXT DEFAULT '',
    fichier TEXT,
    nom_fichier TEXT,
    lu INTEGER NOT NULL DEFAULT 1,
    cree_le TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS statuts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    utilisateur_id INTEGER NOT NULL,
    contact_id INTEGER,
    type TEXT NOT NULL DEFAULT 'texte',
    contenu TEXT DEFAULT '',
    fichier TEXT,
    nom_fichier TEXT,
    vu INTEGER NOT NULL DEFAULT 0,
    cree_le TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS appels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    utilisateur_id INTEGER NOT NULL,
    contact_id INTEGER NOT NULL,
    type TEXT NOT NULL DEFAULT 'audio',
    sens TEXT NOT NULL DEFAULT 'sortant',
    manque INTEGER NOT NULL DEFAULT 0,
    duree INTEGER NOT NULL DEFAULT 0,
    cree_le TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_messages_discussion
    ON messages (utilisateur_id, contact_id, cree_le);
  CREATE INDEX IF NOT EXISTS idx_statuts_utilisateur
    ON statuts (utilisateur_id, cree_le);
  CREATE INDEX IF NOT EXISTS idx_appels_utilisateur
    ON appels (utilisateur_id, cree_le);
`);

const maintenant = () => new Date().toISOString();
const ilYA = (heures) => new Date(Date.now() - heures * 3600 * 1000).toISOString();

const CONTACTS = [
  { numero: '+237677123456', nom: 'Papa', statut: 'Disponible' },
  { numero: '+237699457812', nom: 'Maman', statut: 'À la maison' },
  { numero: '+33612345678', nom: 'Paris', statut: 'Paris, France' },
  { numero: '+12125550134', nom: 'New York', statut: 'New York, USA' },
  { numero: '+819012345678', nom: 'Tokyo', statut: 'Tokyo, Japon' },
  { numero: '+237655987654', nom: 'Douala', statut: 'Douala, Cameroun' },
];

function amorcerContacts() {
  const { total } = db
    .prepare('SELECT COUNT(*) AS total FROM utilisateurs WHERE est_contact = 1')
    .get();
  if (total > 0) return;

  const inserer = db.prepare(
    `INSERT INTO utilisateurs (numero, nom, statut, langue, est_contact, cree_le)
     VALUES (?, ?, ?, 'fr', 1, ?)`,
  );
  CONTACTS.forEach((contact) => {
    inserer.run(contact.numero, contact.nom, contact.statut, maintenant());
  });
}

function idContact(nom) {
  const ligne = db
    .prepare('SELECT id FROM utilisateurs WHERE nom = ? AND est_contact = 1')
    .get(nom);
  return ligne ? ligne.id : null;
}

function amorcerUtilisateur(utilisateurId) {
  const { total } = db
    .prepare('SELECT COUNT(*) AS total FROM messages WHERE utilisateur_id = ?')
    .get(utilisateurId);
  if (total > 0) return;

  const conversations = [
    {
      contact: 'Papa',
      messages: [
        { expediteur: 'contact', texte: 'Bonjour mon fils, tu es bien arrivé ?', heures: 27 },
        { expediteur: 'moi', texte: 'Oui Papa, je suis à Douala depuis hier.', heures: 26.8 },
        { expediteur: 'contact', texte: 'Bien. Passe voir ta mère ce week-end.', heures: 2.2 },
      ],
    },
    {
      contact: 'Maman',
      messages: [
        { expediteur: 'contact', texte: 'Mon enfant, tu as mangé ?', heures: 9 },
        { expediteur: 'moi', texte: 'Oui Maman, merci beaucoup.', heures: 8.9 },
        { expediteur: 'contact', texte: 'Je te garde du ndolé pour dimanche.', heures: 1.1 },
      ],
    },
    {
      contact: 'Paris',
      messages: [
        { expediteur: 'contact', texte: 'On se voit à Paris en mars ?', heures: 30 },
        { expediteur: 'moi', texte: 'Avec plaisir, je regarde les billets.', heures: 29.5 },
        { expediteur: 'contact', texte: "Je t'envoie les dates ce soir.", heures: 3.4 },
      ],
    },
    {
      contact: 'New York',
      messages: [
        { expediteur: 'contact', texte: 'Il est quelle heure chez toi ?', heures: 14 },
        { expediteur: 'moi', texte: '23 h, je vais dormir. Bonne journée !', heures: 13.8 },
      ],
    },
    {
      contact: 'Tokyo',
      messages: [
        { expediteur: 'contact', texte: 'Le projet avance bien de mon côté.', heures: 40 },
        { expediteur: 'moi', texte: 'Parfait, on en parle demain.', heures: 39.6 },
      ],
    },
    {
      contact: 'Douala',
      messages: [
        { expediteur: 'contact', texte: 'Le taxi est en route, 10 minutes.', heures: 6 },
        { expediteur: 'moi', texte: "Ok, à tout de suite.", heures: 5.9 },
      ],
    },
  ];

  const insererMessage = db.prepare(
    `INSERT INTO messages (utilisateur_id, contact_id, expediteur, type, contenu, lu, cree_le)
     VALUES (?, ?, ?, 'texte', ?, ?, ?)`,
  );

  conversations.forEach((conversation) => {
    const contactId = idContact(conversation.contact);
    if (!contactId) return;
    conversation.messages.forEach((message) => {
      const lu = message.expediteur === 'moi' ? 1 : message.heures > 5 ? 1 : 0;
      insererMessage.run(
        utilisateurId,
        contactId,
        message.expediteur,
        message.texte,
        lu,
        ilYA(message.heures),
      );
    });
  });

  const insererStatut = db.prepare(
    `INSERT INTO statuts (utilisateur_id, contact_id, type, contenu, vu, cree_le)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );
  [
    { contact: 'Maman', type: 'photo', contenu: 'Le ndolé du dimanche', heures: 2, vu: 0 },
    { contact: 'Paris', type: 'texte', contenu: 'Paris sous la neige ce matin', heures: 5, vu: 0 },
    { contact: 'New York', type: 'photo', contenu: 'Times Square ce soir', heures: 8, vu: 0 },
    { contact: 'Papa', type: 'texte', contenu: 'Au champ ce matin', heures: 20, vu: 1 },
  ].forEach((statut) => {
    const contactId = idContact(statut.contact);
    if (!contactId) return;
    insererStatut.run(
      utilisateurId,
      contactId,
      statut.type,
      statut.contenu,
      statut.vu,
      ilYA(statut.heures),
    );
  });

  const insererAppel = db.prepare(
    `INSERT INTO appels (utilisateur_id, contact_id, type, sens, manque, duree, cree_le)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  [
    { contact: 'Papa', type: 'audio', sens: 'sortant', manque: 0, duree: 132, heures: 1.5 },
    { contact: 'Maman', type: 'video', sens: 'entrant', manque: 0, duree: 312, heures: 4 },
    { contact: 'Paris', type: 'audio', sens: 'entrant', manque: 1, duree: 0, heures: 9 },
    { contact: 'New York', type: 'video', sens: 'sortant', manque: 0, duree: 744, heures: 26 },
    { contact: 'Tokyo', type: 'audio', sens: 'sortant', manque: 1, duree: 0, heures: 30 },
    { contact: 'Douala', type: 'audio', sens: 'entrant', manque: 0, duree: 68, heures: 48 },
  ].forEach((appel) => {
    const contactId = idContact(appel.contact);
    if (!contactId) return;
    insererAppel.run(
      utilisateurId,
      contactId,
      appel.type,
      appel.sens,
      appel.manque,
      appel.duree,
      ilYA(appel.heures),
    );
  });
}

amorcerContacts();

module.exports = { db, DOSSIER, DOSSIER_FICHIERS, amorcerUtilisateur, maintenant };
