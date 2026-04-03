const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Autorise le front-end à appeler cette API
app.use(cors());
app.use(express.json());

// Stockage en mémoire (remplacé par PostgreSQL en prod)
let services = [];
let nextId = 1;

// GET — récupérer tous les services
app.get('/api/services', (req, res) => {
  res.json(services);
});

// POST — ajouter un service
app.post('/api/services', (req, res) => {
  const { name, url, type, status } = req.body;
  const service = { id: nextId++, name, url, type, status, created_at: new Date() };
  services.push(service);
  res.status(201).json(service);
});

// DELETE — supprimer un service
app.delete('/api/services/:id', (req, res) => {
  const id = parseInt(req.params.id);
  services = services.filter(s => s.id !== id);
  res.json({ message: 'Supprimé' });
});

// Health check (utilisé par Azure pour vérifier que l'app tourne)
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => console.log(`API démarrée sur http://localhost:${PORT}`));
