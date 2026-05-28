# 💼 Managix RH

Managix RH est une application web moderne de gestion des ressources humaines. Elle propose un portail d'administration complet pour la gestion des collaborateurs et des congés, ainsi qu'un espace employé dédié au pointage quotidien et au suivi des demandes.

---

## 🛠️ Stack Technique

L'application est construite autour d'une architecture monorepo découplée :

*   **Frontend** : React 19, Vite 8, TailwindCSS 4, React Router v7, Axios.
*   **Backend** : Node.js, Express 5.
*   **Base de données** : SQLite 3 (migration complète depuis MySQL pour un fonctionnement local autonome et sans configuration requise).
*   **Messagerie (SMTP)** : Nodemailer configuré avec le relais SMTP Brevo. Comporte également un système de journalisation résilient en console en mode développement.

---

## ✨ Fonctionnalités Clés

### 🔐 Authentification & Sécurité (OTP)
*   **Administrateur** : Authentification renforcée par double facteur (OTP reçu par e-mail ou affiché dans la console du serveur).
*   **Collaborateurs** : Inscription sécurisée avec définition du mot de passe et double validation obligatoire par code OTP envoyé par e-mail. Connexion par e-mail et mot de passe.

### 👥 Espace Administrateur
*   **Validation des inscriptions** : Tableau de bord pour valider ou rejeter les demandes d'inscription des nouveaux employés.
*   **Gestion des effectifs** : Vue détaillée de tous les collaborateurs, activation/désactivation des comptes.
*   **Gestion des congés** : Validation ou rejet des demandes de congés déposées par les employés en temps réel.
*   **Rapports RH** : Génération de rapports de présence et de congés personnalisables sur des plages de dates définies.

### ⏱️ Espace Employé
*   **Système de Pointage** : Enregistrement de l'heure d'arrivée, de début et de fin de pause, et de départ. Calcul automatique en temps réel des heures travaillées.
*   **Demandes de Congés** : Formulaire de demande de congés et historique de suivi du statut (En attente, Approuvé, Rejeté).
*   **Notifications** : Alertes en temps réel (ex: validation d'une demande d'inscription ou d'un congé).

---

## 🚀 Guide de Démarrage Rapide

### 📋 Prérequis
*   [Node.js](https://nodejs.org/) (Version 18 ou supérieure recommandée)
*   [npm](https://www.npmjs.com/)

### 🔧 1. Configuration des variables d'environnement
Créez ou modifiez le fichier `.env` dans le dossier `backend/` :
```env
PORT=5000
NODE_ENV=development

JWT_SECRET=votre_cle_secrete_jwt
JWT_EXPIRES_IN=8h
OTP_EXPIRES_MINUTES=10

# Configuration SMTP Brevo (relais e-mails)
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=votre_compte_brevo@smtp-brevo.com
SMTP_PASS=votre_cle_smtp_brevo
MAIL_FROM="Managix RH <votre_expediteur_valide@domaine.com>"
```

### 📦 2. Installation récursive
Installez toutes les dépendances (frontend et backend) en exécutant simplement cette commande à la racine du projet :
```bash
npm install
```
*Note : Grâce au script `postinstall` configuré, npm se charge d'exécuter automatiquement les installations dans les sous-répertoires.*

### 🖥️ 3. Lancement de l'application
Démarrez simultanément le serveur backend Express (port 5000) et le serveur frontend React Vite (port 5173) en une seule commande depuis la racine :
```bash
npm run dev
# ou
npm start
```
Les logs consolidés du frontend et du backend s'afficheront directement dans votre console avec un code couleur (bleu/vert) pour distinguer les flux.

---

## 📂 Structure du Projet

```text
├── backend/                  # API Rest (Node.js & Express)
│   ├── database.sqlite       # Base de données SQLite locale
│   ├── src/
│   │   ├── config/           # Configurations BDD & Mailer
│   │   ├── controllers/      # Logique métier des contrôleurs
│   │   ├── middleware/       # Gardes d'authentification et CORS
│   │   ├── routes/           # Définition des endpoints d'API
│   │   ├── services/         # Services BDD, Mailer & OTP
│   │   └── utils/
│   ├── package.json
│   └── server.js             # Point d'entrée de l'API
│
├── frontend/                 # Client React (Vite)
│   ├── src/
│   │   ├── components/       # Composants partagés (boutons, inputs)
│   │   ├── context/          # Contextes globaux (Auth)
│   │   ├── layouts/          # Layouts de page (Admin, Collaborateur)
│   │   ├── pages/            # Écrans publics, admin et employé
│   │   ├── services/         # Clients HTTP Axios
│   │   ├── App.jsx           # Configuration des routes
│   │   └── main.jsx
│   └── package.json
│
├── run.js                    # Script d'orchestration de démarrage
└── package.json              # Gestionnaire de scripts racine
```
