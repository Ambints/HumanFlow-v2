const pool = require('./src/config/db.config.js');

async function testDatabase() {
    try {
        console.log('Test de connexion à PostgreSQL...');
        
        // Test de connexion simple
        const result = await pool.query('SELECT NOW() as current_time');
        console.log('✅ Connexion réussie à PostgreSQL');
        console.log('Heure du serveur:', result.rows[0].current_time);
        
        // Vérifier si la table employee existe
        const tableCheck = await pool.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_name = 'employee'
            );
        `);
        
        console.log('Table employee existe?', tableCheck.rows[0].exists);
        
        // Compter les employés
        const countResult = await pool.query('SELECT COUNT(*) FROM employee');
        console.log('Nombre d\'employés:', countResult.rows[0].count);
        
        // Lister les tables
        const tables = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name;
        `);
        
        console.log('\nTables disponibles:');
        tables.rows.forEach(table => {
            console.log('  -', table.table_name);
        });
        
    } catch (error) {
        console.error('❌ Erreur de connexion:', error.message);
    } finally {
        process.exit();
    }
}

testDatabase();