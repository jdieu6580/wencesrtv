# WencesRTV - Plateforme de Gestion des Appareils Mobiles

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-18.x-61dafb.svg)

## 📱 Description

WencesRTV est une plateforme centralisée de gestion et de sécurisation des appareils mobiles au Bénin. Elle permet de :
- ✅ Vérifier l'IMEI d'un téléphone avant l'achat
- 🔒 Enregistrer la propriété d'un appareil
- 🚨 Signaler un appareil volé ou perdu
- 📊 Gérer une base de données centralisée des IMEI

## 🚀 Fonctionnalités

### Pour les Utilisateurs
- **Vérification IMEI** : Contrôle instantané du statut d'un appareil
- **Enregistrement** : Certificat de propriété officiel (PDF)
- **Signalement** : Déclaration de vol/perte avec preuve
- **Recherche** : Retrouver un appareil déclaré trouvé

### Pour les Administrateurs
- **Dashboard complet** : Statistiques en temps réel
- **Gestion des signalements** : Validation et suivi
- **Liste noire IMEI** : Gestion centralisée
- **Configuration** : Tarification dynamique et paramètres FedaPay

### Paiements
- 💳 Intégration **FedaPay** (Mobile Money & Cartes)
- 💰 Tarification dynamique configurable
- 📄 Génération automatique de certificats PDF

## 🛠️ Technologies

### Backend
- **Node.js** + **Express.js**
- **SQLite** (base de données)
- **FedaPay SDK** (paiements)
- **PDFKit** (génération de certificats)

### Frontend
- **React 18** + **React Router**
- **Axios** (API calls)
- **React Icons** (icônes)
- **React Toastify** (notifications)
- **fedapay-reactjs** (composant de paiement)

## 📦 Installation

### Prérequis
- Node.js >= 16.0.0
- npm ou yarn

### 1. Cloner le repository
```bash
git clone https://github.com/votre-username/wencesrtv.git
cd wencesrtv
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configuration

Créez un fichier `.env` dans le dossier `backend/` :
```env
PORT=5001
NODE_ENV=development
JWT_SECRET=votre_secret_jwt_tres_securise
ADMIN_SECRET=votre_secret_admin

# FedaPay (configuré via l'interface admin)
FEDAPAY_PUBLIC_KEY=pk_sandbox_votre_cle
FEDAPAY_SECRET_KEY=sk_sandbox_votre_cle
```

### 4. Lancer l'application
```bash
npm start
```

L'application sera accessible sur :
- **Frontend** : http://localhost:3000
- **Backend** : http://localhost:5001

## 📁 Structure du Projet

```
wencesrtv/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Logique métier
│   │   ├── routes/          # Routes API
│   │   ├── services/        # Services (FedaPay, etc.)
│   │   ├── utils/           # Utilitaires (PDF, etc.)
│   │   ├── database.js      # Configuration SQLite
│   │   └── server.js        # Point d'entrée
│   ├── uploads/             # Fichiers uploadés
│   └── certificates/        # Certificats PDF
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Composants réutilisables
│   │   ├── pages/           # Pages de l'application
│   │   ├── services/        # Services API
│   │   ├── context/         # Context React (Auth)
│   │   └── styles/          # CSS global
│   └── package.json
└── package.json             # Scripts concurrents
```

## 🔐 Sécurité

- ✅ Authentification JWT
- ✅ Validation des entrées
- ✅ Protection CSRF
- ✅ Gestion des erreurs centralisée
- ✅ Variables d'environnement pour les secrets
- ⚠️ **Important** : Ne jamais commiter le fichier `.env`

## 📱 Responsive Design

L'application est entièrement responsive et optimisée pour :
- 📱 **Mobile** (< 600px) : Menu hamburger, navigation tactile
- 📱 **Tablette** (600-992px) : Grilles adaptatives
- 💻 **Desktop** (> 992px) : Interface complète

## 🎨 Fonctionnalités Avancées

- **Overlay Backdrop** : Fermeture intuitive du menu mobile
- **Animations fluides** : Transitions cubic-bezier
- **Accessibilité** : Labels ARIA, navigation clavier
- **ErrorBoundary** : Gestion élégante des erreurs React
- **Lazy Loading** : Optimisation des performances

## 🧪 Tests

```bash
# Tests backend (à implémenter)
npm run test:backend

# Tests frontend (à implémenter)
npm run test:frontend
```

## 📄 License

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👥 Contributeurs

- **Wences** - Développeur principal

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :
1. Forkez le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add AmazingFeature'`)
4. Pushez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📞 Support

Pour toute question ou problème, ouvrez une [issue](https://github.com/votre-username/wencesrtv/issues).

---

Fait avec ❤️ au Bénin 🇧🇯
