const path = require('path');
const express = require('express');
const multer = require('multer');
const { db, DOSSIER_FICHIERS, amorcerUtilisateur, maintenant } = require('./db');

const app = express();
app.use(express.json({ limit: '2mb' }));

const stockage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, DOSSIER_FICHIERS),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname || '').slice(0, 12);
    const base = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    cb(null, `${base}${extension}`);
  },
});

const televerser = multer({
  storage: stockage,
  limits: { fileSize: 30 * 1024 * 1024 },
});

app.use('/api/fichiers', express.static(DOSSIER_FICHIERS, { maxAge: '7d' }));

const TYPES = ['texte', 'photo', 'video', 'document', 'musique', 'vocal'];

function urlFichier(fichier) {
  return fichier ? `/api/fichiers/${fichier}` : null;
}

function contactValide(id) {
  return db
    .prepare('SELECT * FROM utilisateurs WHERE id = ? AND est_contact = 1')
    .get(Number(id));
}

function connecte(req, res, next) {
  const id = Number(req.get('x-utilisateur-id'));
  const utilisateur = id
    ? db.prepare('SELECT * FROM utilisateurs WHERE id = ? AND est_contact = 0').get(id)
    : null;
  if (!utilisateur) return res.status(401).json({ erreur: 'non_connecte' });
  req.utilisateur = utilisateur;
  return next();
}

app.get('/api/sante', (_req, res) => res.json({ ok: true }));

// --- Utilisateurs -----------------------------------------------------------

app.post('/api/utilisateurs/connexion', (req, res) => {
  const brut = String(req.body?.numero || '').replace(/[^0-9+]/g, '');
  const numero = brut.startsWith('+') ? brut : `+237${brut.replace(/^237/, '')}`;
  const chiffres = numero.replace(/\D/g, '');
  if (chiffres.length < 8 || chiffres.length > 15) {
    return res.status(400).json({ erreur: 'numero_invalide' });
  }

  let utilisateur = db
    .prepare('SELECT * FROM utilisateurs WHERE numero = ? AND est_contact = 0')
    .get(numero);

  if (!utilisateur) {
    const info = db
      .prepare(
        `INSERT INTO utilisateurs (numero, nom, statut, langue, est_contact, cree_le)
         VALUES (?, ?, ?, 'fr', 0, ?)`,
      )
      .run(numero, 'Moi', 'Disponible', maintenant());
    utilisateur = db
      .prepare('SELECT * FROM utilisateurs WHERE id = ?')
      .get(info.lastInsertRowid);
    amorcerUtilisateur(utilisateur.id);
  }

  return res.json({ utilisateur });
});

app.get('/api/moi', connecte, (req, res) => res.json({ utilisateur: req.utilisateur }));

app.patch('/api/moi', connecte, televerser.single('photo'), (req, res) => {
  const nom = typeof req.body.nom === 'string' ? req.body.nom.trim().slice(0, 60) : null;
  const statut = typeof req.body.statut === 'string' ? req.body.statut.trim().slice(0, 120) : null;
  const langue = typeof req.body.langue === 'string' ? req.body.langue.slice(0, 5) : null;
  const photo = req.file ? urlFichier(req.file.filename) : null;

  db.prepare(
    `UPDATE utilisateurs
     SET nom = COALESCE(?, nom),
         statut = COALESCE(?, statut),
         langue = COALESCE(?, langue),
         photo = COALESCE(?, photo)
     WHERE id = ?`,
  ).run(nom, statut, langue, photo, req.utilisateur.id);

  const utilisateur = db
    .prepare('SELECT * FROM utilisateurs WHERE id = ?')
    .get(req.utilisateur.id);
  return res.json({ utilisateur });
});

// --- Discussions ------------------------------------------------------------

app.get('/api/discussions', connecte, (req, res) => {
  const id = req.utilisateur.id;
  const discussions = db
    .prepare(
      `SELECT c.id, c.nom, c.numero, c.statut, c.photo,
              (SELECT m.contenu FROM messages m
                WHERE m.utilisateur_id = @id AND m.contact_id = c.id
                ORDER BY m.cree_le DESC LIMIT 1) AS dernier_contenu,
              (SELECT m.type FROM messages m
                WHERE m.utilisateur_id = @id AND m.contact_id = c.id
                ORDER BY m.cree_le DESC LIMIT 1) AS dernier_type,
              (SELECT m.cree_le FROM messages m
                WHERE m.utilisateur_id = @id AND m.contact_id = c.id
                ORDER BY m.cree_le DESC LIMIT 1) AS dernier_le,
              (SELECT COUNT(*) FROM messages m
                WHERE m.utilisateur_id = @id AND m.contact_id = c.id
                  AND m.expediteur = 'contact' AND m.lu = 0) AS non_lus
       FROM utilisateurs c
       WHERE c.est_contact = 1
       ORDER BY COALESCE(dernier_le, '') DESC, c.nom ASC`,
    )
    .all({ id });
  return res.json({ discussions });
});

app.get('/api/discussions/:contactId', connecte, (req, res) => {
  const contact = contactValide(req.params.contactId);
  if (!contact) return res.status(404).json({ erreur: 'contact_inconnu' });

  db.prepare(
    `UPDATE messages SET lu = 1
     WHERE utilisateur_id = ? AND contact_id = ? AND expediteur = 'contact'`,
  ).run(req.utilisateur.id, contact.id);

  const messages = db
    .prepare(
      `SELECT * FROM messages
       WHERE utilisateur_id = ? AND contact_id = ?
       ORDER BY cree_le ASC, id ASC`,
    )
    .all(req.utilisateur.id, contact.id)
    .map((message) => ({ ...message, fichier: urlFichier(message.fichier) }));

  return res.json({ contact, messages });
});

app.post(
  '/api/discussions/:contactId/messages',
  connecte,
  televerser.single('fichier'),
  (req, res) => {
    const contact = contactValide(req.params.contactId);
    if (!contact) return res.status(404).json({ erreur: 'contact_inconnu' });

    const type = TYPES.includes(req.body.type) ? req.body.type : 'texte';
    const contenu = typeof req.body.contenu === 'string' ? req.body.contenu.slice(0, 4000) : '';
    const fichier = req.file ? req.file.filename : null;

    if (type === 'texte' && !contenu.trim()) {
      return res.status(400).json({ erreur: 'message_vide' });
    }
    if (type !== 'texte' && !fichier) {
      return res.status(400).json({ erreur: 'fichier_manquant' });
    }

    const info = db
      .prepare(
        `INSERT INTO messages
           (utilisateur_id, contact_id, expediteur, type, contenu, fichier, nom_fichier, lu, cree_le)
         VALUES (?, ?, 'moi', ?, ?, ?, ?, 1, ?)`,
      )
      .run(
        req.utilisateur.id,
        contact.id,
        type,
        contenu,
        fichier,
        req.file ? req.file.originalname : null,
        maintenant(),
      );

    const message = db
      .prepare('SELECT * FROM messages WHERE id = ?')
      .get(info.lastInsertRowid);

    return res.status(201).json({
      message: { ...message, fichier: urlFichier(message.fichier) },
    });
  },
);

// --- Statuts ----------------------------------------------------------------

function nettoyerStatuts() {
  const limite = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  db.prepare('DELETE FROM statuts WHERE cree_le < ?').run(limite);
  return limite;
}

app.get('/api/statuts', connecte, (req, res) => {
  const limite = nettoyerStatuts();
  const id = req.utilisateur.id;

  const miens = db
    .prepare(
      `SELECT s.*, u.nom, u.photo FROM statuts s
       JOIN utilisateurs u ON u.id = s.utilisateur_id
       WHERE s.utilisateur_id = ? AND s.contact_id IS NULL AND s.cree_le >= ?
       ORDER BY s.cree_le DESC`,
    )
    .all(id, limite)
    .map((statut) => ({ ...statut, fichier: urlFichier(statut.fichier) }));

  const autres = db
    .prepare(
      `SELECT s.*, c.nom, c.photo FROM statuts s
       JOIN utilisateurs c ON c.id = s.contact_id
       WHERE s.utilisateur_id = ? AND s.contact_id IS NOT NULL AND s.cree_le >= ?
       ORDER BY s.cree_le DESC`,
    )
    .all(id, limite)
    .map((statut) => ({ ...statut, fichier: urlFichier(statut.fichier) }));

  return res.json({
    miens,
    recents: autres.filter((statut) => !statut.vu),
    vus: autres.filter((statut) => statut.vu),
  });
});

app.post('/api/statuts', connecte, televerser.single('fichier'), (req, res) => {
  const type = TYPES.includes(req.body.type) ? req.body.type : 'texte';
  const contenu = typeof req.body.contenu === 'string' ? req.body.contenu.slice(0, 500) : '';
  const fichier = req.file ? req.file.filename : null;

  if (type === 'texte' && !contenu.trim()) {
    return res.status(400).json({ erreur: 'statut_vide' });
  }
  if (type !== 'texte' && !fichier) {
    return res.status(400).json({ erreur: 'fichier_manquant' });
  }

  const info = db
    .prepare(
      `INSERT INTO statuts (utilisateur_id, contact_id, type, contenu, fichier, nom_fichier, vu, cree_le)
       VALUES (?, NULL, ?, ?, ?, ?, 0, ?)`,
    )
    .run(req.utilisateur.id, type, contenu, fichier, req.file?.originalname || null, maintenant());

  const statut = db.prepare('SELECT * FROM statuts WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json({ statut: { ...statut, fichier: urlFichier(statut.fichier) } });
});

app.post('/api/statuts/:id/vu', connecte, (req, res) => {
  db.prepare('UPDATE statuts SET vu = 1 WHERE id = ? AND utilisateur_id = ?').run(
    Number(req.params.id),
    req.utilisateur.id,
  );
  return res.json({ ok: true });
});

app.delete('/api/statuts/:id', connecte, (req, res) => {
  db.prepare(
    'DELETE FROM statuts WHERE id = ? AND utilisateur_id = ? AND contact_id IS NULL',
  ).run(Number(req.params.id), req.utilisateur.id);
  return res.json({ ok: true });
});

// --- Appels -----------------------------------------------------------------

app.get('/api/appels', connecte, (req, res) => {
  const appels = db
    .prepare(
      `SELECT a.*, c.nom, c.photo FROM appels a
       JOIN utilisateurs c ON c.id = a.contact_id
       WHERE a.utilisateur_id = ?
       ORDER BY a.cree_le DESC, a.id DESC`,
    )
    .all(req.utilisateur.id);
  return res.json({ appels });
});

app.post('/api/appels', connecte, (req, res) => {
  const contact = contactValide(req.body?.contact_id);
  if (!contact) return res.status(404).json({ erreur: 'contact_inconnu' });

  const type = req.body.type === 'video' ? 'video' : 'audio';
  const sens = req.body.sens === 'entrant' ? 'entrant' : 'sortant';
  const manque = req.body.manque ? 1 : 0;
  const duree = Math.max(0, Math.min(Number(req.body.duree) || 0, 86400));

  const info = db
    .prepare(
      `INSERT INTO appels (utilisateur_id, contact_id, type, sens, manque, duree, cree_le)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(req.utilisateur.id, contact.id, type, sens, manque, duree, maintenant());

  const appel = db
    .prepare(
      `SELECT a.*, c.nom, c.photo FROM appels a
       JOIN utilisateurs c ON c.id = a.contact_id
       WHERE a.id = ?`,
    )
    .get(info.lastInsertRowid);

  return res.status(201).json({ appel });
});

app.use((_req, res) => res.status(404).json({ erreur: 'introuvable' }));

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`API MboaChat sur http://0.0.0.0:${PORT}`);
});
