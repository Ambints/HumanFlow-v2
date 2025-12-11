// HumanFlow-v2/src/controllers/auth.controller.js
const bcrypt = require('bcryptjs');
const Entreprise = require('../models/entreprise.model.js');
// Chemin corrigé : 'controllers' -> '..' -> 'src' -> 'models' -> 'entreprise.model.js'

const AuthController = {

    // POST /api/register
    async register(req, res) {
        // Le front-end doit envoyer : { nom, email, password, companyName }
        const { companyName, userName, companyEmail, password } = req.body;

        try {
            // 1. Vérification : L'utilisateur existe-t-il déjà ?
            const existingUser = await Entreprise.findByEmail(companyEmail);
            if (existingUser) {
                return res.status(400).json({ message: "Cet email est déjà utilisé." });
            }

            // 2. Hachage du mot de passe
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            // 3. Création de l'entreprise dans la BDD
            const newUser = await Entreprise.create(
                companyName,
                userName,
                companyEmail,
                hashedPassword
            );

            res.status(201).json({
                message: "Compte créé avec succès.",
                id_entreprise: newUser.id_entreprises
            });

        } catch (error) {
            console.error('Erreur inscription:', error);
            res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
        }
    },

    // POST /api/login
    async login(req, res) {
        // Le front-end doit envoyer : { email, password }
        const { companyEmail, password } = req.body;

        try {
            // 1. Trouver l'utilisateur par email
            const user = await Entreprise.findByEmail(companyEmail);
            if (!user) {
                // IMPORTANT : Ne pas spécifier si c'est l'email ou le mot de passe qui est faux
                return res.status(401).json({ message: "Identifiants incorrects." });
            }

            // 2. Comparer le mot de passe fourni avec le mot de passe hashé en BDD
            const isMatch = await bcrypt.compare(password, user.password_entreprises);

            if (!isMatch) {
                return res.status(401).json({ message: "Identifiants incorrects." });
            }

            // 3. Succès de la connexion (À ce stade, vous devriez créer un JWT)
            res.json({
                message: "Connexion réussie.",
                id_entreprise: user.id_entreprises
            });

        } catch (error) {
            console.error('Erreur connexion:', error);
            res.status(500).json({ message: "Erreur serveur lors de la connexion." });
        }
    }
};

module.exports = AuthController;