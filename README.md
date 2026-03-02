# Track&Go - Application Mobile de Suivi Logistique

Application mobile React Native (Expo) destinée aux entreprises de transport express pour la gestion du **dernier kilomètre**. Elle permet aux livreurs de gérer leur tournée, scanner les colis, enregistrer des preuves de livraison géo-certifiées et signaler des incidents.

## Fonctionnalités

- **Authentification sécurisée** - Connexion livreur avec session persistante
- **Tableau de bord interactif** - Vue liste FlatList optimisée + statistiques en temps réel
- **Carte interactive** - Visualisation des points de livraison sur react-native-maps
- **Scan de codes-barres** - Validation des colis par scan caméra (1D/2D) avec vérification d'ID
- **Preuve de livraison géo-certifiée** - Capture GPS automatique lors de la validation
- **Gestion d'incidents** - Formulaire multi-étapes avec capture photo et commentaires
- **Filtrage en temps réel** - Filtres par statut (En attente, Livré, Incident, Échoué)
- **Persistance locale** - Sauvegarde AsyncStorage pour fonctionnement hors-ligne
- **Pull-to-refresh** - Rafraîchissement des données à la demande

## Architecture du Projet

```
Track-Go/
├── app/                          # Écrans (Expo Router - file-based navigation)
│   ├── _layout.tsx               # Layout racine (providers)
│   ├── index.tsx                  # Redirection auth/tabs
│   ├── (auth)/                   # Auth Flow
│   │   ├── _layout.tsx
│   │   └── login.tsx             # Écran de connexion
│   ├── (tabs)/                   # Tabs Flow (navigation principale)
│   │   ├── _layout.tsx           # Configuration des onglets
│   │   ├── index.tsx             # Ma Tournée (Dashboard + FlatList)
│   │   ├── map.tsx               # Vue Carte
│   │   └── profile.tsx           # Profil livreur
│   └── package/                  # Stack imbriquée (détail colis)
│       ├── _layout.tsx
│       ├── [id].tsx              # Détail d'un colis
│       ├── scan.tsx              # Scanner de codes-barres
│       └── incident.tsx          # Formulaire d'incident
├── src/
│   ├── components/               # Composants réutilisables
│   │   ├── PackageCard.tsx       # Carte de colis (mémorisée)
│   │   ├── StatsCard.tsx         # Carte statistique
│   │   ├── ProgressBar.tsx       # Barre de progression
│   │   ├── StatusFilter.tsx      # Filtres par statut
│   │   └── EmptyState.tsx        # État vide
│   ├── context/                  # State management (Context API)
│   │   ├── AuthContext.tsx       # État d'authentification
│   │   └── PackagesContext.tsx   # État des colis et tournée
│   ├── hooks/                    # Hooks personnalisés
│   │   └── useLocation.ts       # Hook de géolocalisation
│   ├── services/                 # Couche de services
│   │   ├── api.ts                # Client API REST
│   │   └── storage.ts            # Persistance AsyncStorage
│   ├── constants/                # Constantes
│   │   ├── colors.ts             # Design System (couleurs, espacement)
│   │   └── api.ts                # Configuration API
│   └── types/                    # Types TypeScript
│       └── index.ts              # Modèles de données
├── server/                       # Mock API
│   ├── db.json                   # Base de données JSON-Server
│   └── Dockerfile                # Image Docker pour l'API
├── .github/
│   └── workflows/
│       └── ci.yml                # Pipeline CI/CD (Lint + Typecheck + Docker)
├── docker-compose.yml            # Orchestration Docker
├── tsconfig.json                 # Configuration TypeScript (strict)
├── .eslintrc.json                # Configuration ESLint
└── app.json                      # Configuration Expo
```

## Prérequis

- **Node.js** >= 18 (recommandé : 20.x)
- **npm** >= 9
- **Expo CLI** : `npm install -g expo-cli`
- **Docker** et **Docker Compose** (pour le serveur mock API)
- **Android Studio** avec un émulateur configuré, **ou** l'application **Expo Go** sur un appareil physique
- (Optionnel) **Xcode** pour iOS (macOS uniquement)

## Guide d'Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/<votre-username>/Track-Go.git
cd Track-Go
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Démarrer le serveur Mock API (Docker)

Le projet utilise **JSON-Server** dans un conteneur Docker pour simuler l'API REST.

```bash
# Construire et démarrer le conteneur
docker-compose up -d

# Vérifier que l'API fonctionne
curl http://localhost:3001/packages
```

L'API sera accessible sur `http://localhost:3001` avec les endpoints :
- `GET /drivers` - Liste des livreurs
- `GET /packages` - Liste des colis
- `GET /routes` - Liste des tournées
- `PATCH /packages/:id` - Mettre à jour un colis

**Alternative sans Docker :**

```bash
# Installer json-server globalement
npm install -g json-server

# Lancer le serveur
json-server --watch server/db.json --port 3001
```

### 4. Configurer l'hôte API (si nécessaire)

Par défaut, l'application détecte automatiquement l'hôte selon la plateforme :
- **Android Emulator** : `10.0.2.2:3001`
- **iOS Simulator** : `localhost:3001`

Si vous utilisez un appareil physique avec Expo Go, modifiez `src/constants/api.ts` :

```typescript
const DEFAULT_HOST = "VOTRE_IP_LOCALE"; // ex: "192.168.1.100"
```

### 5. Lancer l'application

```bash
# Démarrer le serveur de développement Expo
npm start

# Ou directement sur une plateforme :
npm run android    # Émulateur Android
npm run ios        # Simulateur iOS (macOS)
npm run web        # Navigateur Web
```

Scannez le QR code avec **Expo Go** (Android/iOS) pour tester sur un appareil physique.

### 6. Comptes de démonstration

| Email               | Mot de passe  | Nom            |
|---------------------|---------------|----------------|
| ayoub@trackgo.com   | password123   | Ayoub Mashate  |
| salah@trackgo.com   | password123   | Salah Eddine   |

## Scripts Disponibles

| Commande            | Description                                |
|---------------------|--------------------------------------------|
| `npm start`         | Démarre le serveur de développement Expo   |
| `npm run android`   | Lance sur émulateur/appareil Android       |
| `npm run ios`       | Lance sur simulateur iOS                   |
| `npm run web`       | Lance dans le navigateur                   |
| `npm run lint`      | Exécute ESLint sur le code TypeScript      |
| `npm run typecheck` | Vérifie le typage TypeScript               |

## Stack Technique

| Technologie                        | Rôle                                      |
|------------------------------------|--------------------------------------------|
| **React Native** (Expo SDK 55)     | Framework mobile cross-platform            |
| **TypeScript** (strict)            | Typage statique                            |
| **Expo Router**                    | Navigation file-based (Auth → Tabs → Stack)|
| **expo-camera**                    | Scan de codes-barres 1D/2D                 |
| **expo-location**                  | Géolocalisation GPS                        |
| **expo-image-picker**              | Capture photo pour incidents               |
| **react-native-maps**             | Cartes interactives                        |
| **AsyncStorage**                   | Persistance locale                         |
| **Context API + useReducer**       | State management                           |
| **JSON-Server** (Docker)           | Mock API REST                              |
| **GitHub Actions**                 | CI/CD (Lint + Typecheck + Docker build)    |

## CI/CD Pipeline

Le pipeline GitHub Actions s'exécute automatiquement sur chaque **Pull Request** et **push sur main** :

1. **Lint** - Vérification ESLint du code
2. **Typecheck** - Vérification TypeScript (compilation sans erreur)
3. **Docker Build** - Construction et test du conteneur API mock

## Navigation

L'application utilise une **architecture de navigation hybride** :

```
Auth Flow (Stack)
  └── Login

Tabs Flow (après authentification)
  ├── Ma Tournée (FlatList + Stats)
  ├── Carte (MapView)
  └── Profil

Package Stack (imbriquée)
  ├── [id] - Détail du colis
  ├── scan - Scanner (modal)
  └── incident - Rapport d'incident (modal)
```

## Gestion des Données

### Architecture à 3 niveaux

1. **Remote API** (JSON-Server via Docker) → Source de vérité
2. **État Global** (Context API + useReducer) → Synchronisation entre écrans
3. **Persistance Locale** (AsyncStorage) → Sauvegarde hors-ligne

### Flux de données

```
API (fetch) → Context (useReducer) → Écrans (useContext)
                    ↕
            AsyncStorage (cache)
```

## Licence

Ce projet est développé dans un cadre pédagogique.
# Track-Go
