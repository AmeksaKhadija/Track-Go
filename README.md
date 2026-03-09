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

### Partie 2 - Fonctionnalités Avancées

- **Synchronisation Offline-First (US6)** - File d'attente persistante d'actions avec UUID, retries automatiques au retour du réseau, feedback visuel (icône cloud)
- **Verrouillage Biométrique (US7)** - FaceID/TouchID via expo-local-authentication, code PIN de secours chiffré (SecureStore), verrouillage automatique en arrière-plan (AppState)
- **Génération de Bon de Livraison PDF (US8)** - Template HTML dynamique, conversion HTML->PDF (expo-print), signature digitale du client (react-native-signature-canvas), partage via expo-sharing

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
│       ├── incident.tsx          # Formulaire d'incident
│       └── signature.tsx         # Signature + Génération PDF
├── src/
│   ├── components/               # Composants réutilisables
│   │   ├── PackageCard.tsx       # Carte de colis (mémorisée)
│   │   ├── StatsCard.tsx         # Carte statistique
│   │   ├── ProgressBar.tsx       # Barre de progression
│   │   ├── StatusFilter.tsx      # Filtres par statut
│   │   ├── EmptyState.tsx        # État vide
│   │   ├── SyncBadge.tsx         # Badge + barre de statut sync
│   │   └── LockScreen.tsx        # Écran de verrouillage (PIN/Bio)
│   ├── context/                  # State management (Context API)
│   │   ├── AuthContext.tsx       # État d'authentification
│   │   ├── PackagesContext.tsx   # État des colis (offline-first)
│   │   ├── SyncContext.tsx       # Gestion de la synchronisation
│   │   └── LockContext.tsx       # Verrouillage biométrique
│   ├── hooks/                    # Hooks personnalisés
│   │   ├── useLocation.ts       # Hook de géolocalisation
│   │   └── useOnlineStatus.ts   # Détection réseau (NetInfo)
│   ├── services/                 # Couche de services
│   │   ├── api.ts                # Client API REST
│   │   ├── storage.ts            # Persistance AsyncStorage
│   │   ├── syncQueue.ts          # File d'attente de sync offline
│   │   ├── secureStorage.ts      # Stockage sécurisé (SecureStore)
│   │   └── pdfGenerator.ts       # Moteur de rendu PDF
│   ├── constants/                # Constantes
│   │   ├── colors.ts             # Design System (couleurs, espacement)
│   │   └── api.ts                # Configuration API
│   └── types/                    # Types TypeScript
│       ├── index.ts              # Modèles de données
│       └── sync.ts               # Types de synchronisation
├── server/                       # Mock API
│   ├── db.json                   # Base de données JSON-Server
│   └── Dockerfile                # Image Docker pour l'API
├── .github/
│   └── workflows/
│       └── ci.yml                # Pipeline CI/CD (Lint + Typecheck + Docker)
├── docker-compose.yml            # Orchestration Docker
├── tsconfig.json                 # Configuration TypeScript (strict)
├── eslint.config.mjs             # Configuration ESLint (flat config)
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
| **@react-native-community/netinfo** | Détection de connectivité réseau         |
| **expo-local-authentication**      | Authentification biométrique (FaceID/Touch)|
| **expo-secure-store**              | Stockage sécurisé chiffré des tokens       |
| **expo-print**                     | Génération de fichiers PDF                 |
| **expo-sharing**                   | Partage de fichiers                        |
| **react-native-signature-canvas**  | Canvas de signature digitale               |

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
  ├── incident - Rapport d'incident (modal)
  └── signature - Signature + PDF (modal)
```

## Gestion des Données

### Architecture à 3 niveaux

1. **Remote API** (JSON-Server via Docker) → Source de vérité
2. **État Global** (Context API + useReducer) → Synchronisation entre écrans
3. **Persistance Locale** (AsyncStorage) → Sauvegarde hors-ligne

### Flux de données (Offline-First)

```
                    ┌─── Online ───► API REST (JSON-Server)
                    │                      │
Action utilisateur ─┤                      ▼
                    │              Context (useReducer)
                    │                      │
                    └─── Offline ──► SyncQueue ──► AsyncStorage
                                     (UUID)        (persistance)
                                       │
                              Retour réseau ──► Replay automatique
```

## Architecture Offline-First (Partie 2)

### Sync Queue

Chaque action hors-ligne est stockée sous forme de :

```typescript
{
  id: string;           // UUID unique
  actionType: 'VALIDATE_DELIVERY' | 'REPORT_INCIDENT';
  payload: object;
  timestamp: number;
  status: 'PENDING' | 'SYNCING' | 'FAILED';
  retryCount: number;   // Max 5 tentatives
}
```

Le `SyncContext` utilise **NetInfo** pour détecter le retour du réseau et rejouer automatiquement les actions en attente, dans l'ordre chronologique.

### Sécurité Biométrique

```
App en arrière-plan (AppState) → Verrouillage automatique
                                        │
                                 ┌──────┴──────┐
                                 │             │
                            Biométrie      Code PIN
                         (FaceID/Touch)    (fallback)
                                 │             │
                                 └──────┬──────┘
                                        ▼
                                   Déverrouillage
```

- Les tokens sont stockés via **SecureStore** (chiffrement natif)
- Le code PIN est chiffré et ne transite jamais en clair
- Le verrouillage est activé dès que l'app passe en arrière-plan

### Génération PDF

```
Données JSON ──► Template HTML ──► expo-print (WebView) ──► Fichier PDF
                      │
               Signature Canvas ──► PNG ──► data:image/png;base64,...
                                            (injecté dans le HTML)
```

Le bon de livraison inclut :
- Informations du colis et du destinataire
- Coordonnées GPS certifiées
- Horodatage
- Signature digitale du client
- Tampon "Livré & Certifié"

## Licence

Ce projet est développé dans un cadre pédagogique.
