// HumanFlow-v2/src/routes/api.js
const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');

// Route de test (optionnelle, peut être retirée)
router.get('/produits', (req, res) => {
    res.json([{ id: 1, nom: "Test" }]);
});

// NOUVELLES ROUTES D'AUTHENTIFICATION
router.post('/register', AuthController.register); // POST /api/register
router.post('/login', AuthController.login);      // POST /api/login

module.exports = router;