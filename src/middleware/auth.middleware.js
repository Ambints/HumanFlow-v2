const pool = require('../config/db.config.js');

const authMiddleware = async (req, res, next) => {
    try {
        console.log(`🔑 Middleware auth appelé pour: ${req.method} ${req.url}`);
        
        // Récupérer la première entreprise de la base
        const entrepriseResult = await pool.query(
            'SELECT id_entreprises, nom_entreprises FROM entreprises LIMIT 1'
        );
        
        if (entrepriseResult.rows.length > 0) {
            req.user = { 
                id_entreprises: entrepriseResult.rows[0].id_entreprises,
                nom_entreprise: entrepriseResult.rows[0].nom_entreprises,
                username: 'admin'
            };
            console.log(`   Entreprise trouvée: ${req.user.nom_entreprise} (ID: ${req.user.id_entreprises})`);
        } else {
            // Si pas d'entreprise, créer une par défaut
            console.log('   ⚠️  Aucune entreprise, création par défaut...');
            const newEntreprise = await pool.query(`
                INSERT INTO entreprises (nom_entreprises, email_entreprises, password_entreprises) 
                VALUES ('Entreprise Par Défaut', 'admin@entreprise.com', 'admin123')
                RETURNING id_entreprises, nom_entreprises
            `);
            
            req.user = { 
                id_entreprises: newEntreprise.rows[0].id_entreprises,
                nom_entreprise: newEntreprise.rows[0].nom_entreprises,
                username: 'admin'
            };
            console.log(`   Entreprise créée: ${req.user.nom_entreprise} (ID: ${req.user.id_entreprises})`);
        }
        
        next();
        
    } catch (error) {
        console.error('❌ Erreur dans authMiddleware:', error);
        // Fallback: utiliser une valeur par défaut
        req.user = { id_entreprises: 1, username: 'admin' };
        next();
    }
};

module.exports = authMiddleware;