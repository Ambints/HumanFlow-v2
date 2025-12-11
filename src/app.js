// HumanFlow-v2/src/app.js
const express = require('express');
const path = require('path');
const app = express();

// Middleware pour analyser le corps des requêtes POST (JSON)
app.use(express.json());

// --- Configuration des fichiers statiques ---
// Puisque app.js est dans 'src/', on remonte d'un niveau (à HumanFlow-v2) pour trouver 'public'
app.use(express.static(path.join(__dirname, '..', 'public')));

// --- Configuration des routes API ---
const apiRouter = require('./routes/api'); // Chemin relatif à src/
app.use('/api', apiRouter);

module.exports = app;