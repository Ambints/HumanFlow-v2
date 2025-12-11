// HumanFlow-v2/src/models/entreprises.model.js
const db = require('../config/db.config');
// Chemin relatif : 'models' -> '..' -> 'src' -> 'config' -> 'db.config.js'

const EntrepriseModel = {


    async create(nom_entreprise, nom_utilisateur, email, hashedPassword) {
        const query = `
            INSERT INTO entreprises (nom_entreprises, nom_utilisateurs, email_entreprises, password_entreprises) 
            VALUES ($1, $2, $3, $4) 
            RETURNING id_entreprises;
        `;
        const values = [nom_entreprise, nom_utilisateur, email, hashedPassword];

        try {
            const result = await db.query(query, values);
            return result.rows[0];
        } catch (error) {
            console.error("Erreur BDD lors de la création d'entreprise :", error);
            throw error;
        }
    },

    /**
     * Recherche une entreprise par son email pour la connexion.
     * @param {string} email - L'email de l'entreprise.
     * @returns {object|null} Les données de l'entreprise ou null.
     */
    async findByEmail(email) {
        const query = `
            SELECT id_entreprises, nom_entreprises, nom_utilisateurs, email_entreprises, password_entreprises 
            FROM entreprises 
            WHERE email_entreprises = $1;
        `;
        const values = [email];

        try {
            const result = await db.query(query, values);
            return result.rows[0] || null;
        } catch (error) {
            console.error("Erreur BDD lors de la recherche par email :", error);
            throw error;
        }
    }
};

module.exports = EntrepriseModel;