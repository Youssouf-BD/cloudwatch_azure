# CloudWatch — Service Monitor

Application full stack de monitoring de services Azure.
**Stack** : HTML/CSS/JS (front) · Node.js + Express (back) · PostgreSQL (BDD)

---

## Lancer en local

### Prérequis
- Node.js 18+
- PostgreSQL (local ou Docker)
- Un éditeur avec Live Server (VS Code recommandé)

---

### 1. Base de données PostgreSQL

#### Option A — PostgreSQL installé localement
```bash
psql -U postgres
CREATE DATABASE cloudwatch;
\q
```

#### Option B — Docker (plus simple)
```bash
docker run --name cloudwatch-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=cloudwatch \
  -p 5432:5432 \
  -d postgres:15
```

> La table `services` est créée automatiquement au démarrage du back-end.

---

### 2. Back-end

```bash
cd backend
cp .env.example .env    # Remplir les variables si besoin (valeurs par défaut OK en local)
npm install
npm run dev             # Démarre avec nodemon (rechargement auto)
```

Vérifier que l'API tourne :
```
http://localhost:3000/health       → { "status": "ok" }
http://localhost:3000/api/services → []
```

---

### 3. Front-end

Ouvrir `frontend/index.html` avec **Live Server** dans VS Code
(clic droit → "Open with Live Server")

> Par défaut le front appelle `http://localhost:3000`.
> Si vous changez le port du back, modifier `API_BASE` dans `index.html`.

---

## Structure du projet

```
cloudwatch/
├── frontend/
│   └── index.html          ← App complète (HTML + CSS + JS)
├── backend/
│   ├── server.js           ← API Express (GET / POST / DELETE)
│   ├── package.json
│   └── .env.example        ← Variables d'environnement (template)
└── README.md
```

---

## Routes API

| Méthode | Route | Description |
|---|---|---|
| GET | `/health` | Health check (utilisé par Azure) |
| GET | `/api/services` | Lister tous les services |
| POST | `/api/services` | Créer un service |
| DELETE | `/api/services/:id` | Supprimer un service |

### Exemple POST
```json
POST http://localhost:3000/api/services
Content-Type: application/json

{
  "name": "API Backend",
  "url": "https://myapi.azurewebsites.net",
  "type": "App Service",
  "status": "UP"
}
```

---

## Problèmes fréquents

### ❌ Erreur CORS
**Symptôme** : Le front ne reçoit pas de réponse, erreur dans la console du navigateur.
**Cause** : L'URL du front n'est pas dans la liste `allowedOrigins` du back.
**Solution** : Ajouter votre URL dans `allowedOrigins` dans `server.js`, ou vérifier que vous utilisez Live Server sur le port 5500.

### ❌ Cannot connect to database
**Symptôme** : Le back plante au démarrage avec une erreur pg.
**Solution** : Vérifier que PostgreSQL tourne et que les variables dans `.env` sont correctes.

### ❌ API hors ligne (indicateur rouge dans le front)
**Symptôme** : L'indicateur "API" est rouge dans le header.
**Solution** : Vérifier que le back tourne bien sur `http://localhost:3000`.
```bash
curl http://localhost:3000/health
```

---

## Déploiement Azure (résumé)

| Composant | Service Azure |
|---|---|
| Front-end | Azure Static Web Apps |
| Back-end | Azure App Service (Node 18) |
| Base de données | Azure Database for PostgreSQL Flexible Server |
| Secrets | Azure Key Vault |
| Réseau | Virtual Network (VNet) |

En production, changer dans `index.html` :
```js
const API_BASE = 'https://myapi.azurewebsites.net';
```
Et ajouter `FRONTEND_URL=https://myapp.azurestaticapps.net` dans les App Settings Azure.
