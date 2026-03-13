# Chatbot IA pour une page de cours Nellapp

Ce projet ajoute un **chatbot IA flottant** sur une page de cours HTML existante.

## Ce que fait le chatbot

- récupère automatiquement le **contenu visible du chapitre** dans `.lesson-content`
- récupère aussi le **titre**, la **date de mise à jour** et les **items du sommaire**
- envoie la question de l’apprenant + le contenu de la page à une **fonction Vercel**
- génère une réponse pédagogique en français

## Fichiers fournis

- `index.html` : votre page de cours modifiée avec le widget injecté
- `chatbot/chatbot.js` : logique front du chatbot
- `chatbot/chatbot.css` : styles du widget
- `api/chat.js` : fonction serverless Vercel qui appelle l’API OpenAI
- `package.json` : dépendances nécessaires
- `vercel.json` : config simple Vercel
- `.env.example` : exemple de variable d’environnement

## Installation

```bash
npm install
```

## Variables d'environnement

Créez un fichier `.env.local` à la racine :

```bash
OPENAI_API_KEY=votre_cle_openai
```

## Lancement en local

```bash
npm run dev
```

## Déploiement GitHub + Vercel

1. poussez ce dossier sur GitHub
2. importez le repo dans Vercel
3. ajoutez la variable d’environnement `OPENAI_API_KEY`
4. redeployez

## Important

Le fichier `index.html` fourni est basé sur votre export HTML uploadé.
Si votre vrai projet contient déjà les assets Nellapp associés, la page gardera son rendu prévu.
Si vous intégrez ce chatbot dans une autre page existante, vous pouvez simplement :

- ajouter `<link rel="stylesheet" href="/chatbot/chatbot.css">` dans le `<head>`
- ajouter `<div id="course-ai-chatbot-root"></div>` avant `</body>`
- ajouter `<script src="/chatbot/chatbot.js" defer></script>` avant `</body>`
- conserver `api/chat.js` côté Vercel

## Personnalisation rapide

Dans `chatbot/chatbot.js`, vous pouvez modifier :

- le titre du widget
- les questions suggérées
- l’URL d’API

Dans `api/chat.js`, vous pouvez modifier :

- le modèle
- le prompt système
- le niveau de cadrage du bot
