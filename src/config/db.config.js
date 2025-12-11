// HumanFlow-v2/src/config/db.config.js
const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres', 
    host: 'localhost',                
    database: 'HumanFlow',
    password: '2007',
    port: 5432,                       
    ssl: false,
    // ------------------------------------
});

pool.connect()
    .then(client => {
        console.log('Connexion à PostgreSQL réussie !');
        client.release();
    })
    .catch(err => {
        // Cette erreur devrait maintenant disparaître
        console.error('Erreur de connexion à la base de données:', err.stack);
    });

module.exports = pool;