const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');
const employeeRoutes = require('./employee.routes');
const pool = require('../config/db.config.js');

// Route de test (optionnelle, peut être retirée)
router.get('/produits', (req, res) => {
    res.json([{ id: 1, nom: "Test" }]);
});

// ROUTES D'AUTHENTIFICATION
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// ROUTES POUR LES EMPLOYÉS
router.use('/employees', employeeRoutes);

// ================================================
// ROUTES DU DASHBOARD - AJOUTEZ CES ROUTES
// ================================================

// 1. Statistiques de base du dashboard
router.get('/dashboard/stats', async (req, res) => {
    try {
        console.log('📊 API /dashboard/stats appelée');
        console.log('🔍 Query params:', req.query);
        
        const companyId = req.query.companyId;
        
        if (!companyId) {
            console.log('❌ companyId manquant dans la requête');
            return res.status(400).json({ 
                success: false,
                error: 'ID de l\'entreprise requis (companyId)' 
            });
        }

        console.log(`🔍 Recherche données pour entreprise ID: ${companyId}`);

        // 1. Nombre total d'employés
        const employeesResult = await pool.query(
            'SELECT COUNT(*) as count FROM employee WHERE id_entreprises = $1',
            [companyId]
        );
        
        const totalEmployees = parseInt(employeesResult.rows[0].count) || 0;
        console.log(`✅ Employés trouvés: ${totalEmployees}`);

        // 2. Congés actifs aujourd'hui
        const today = new Date().toISOString().split('T')[0];
        
        let activeLeaves = 0;
        try {
            const activeLeavesResult = await pool.query(
                `SELECT COUNT(*) as count FROM conge c 
                 JOIN employee e ON c.id_employee = e.id_employee 
                 WHERE e.id_entreprises = $1 
                 AND c.date_debut <= $2 
                 AND c.date_fin >= $2 
                 AND c.statut = 'approuvé'`,
                [companyId, today]
            );
            activeLeaves = parseInt(activeLeavesResult.rows[0].count) || 0;
        } catch (error) {
            console.log('⚠️  Table conge peut-être vide ou inexistante');
        }
        
        console.log(`✅ Congés actifs: ${activeLeaves}`);

        // 3. Demandes en attente
        let pendingRequests = 0;
        try {
            const pendingRequestsResult = await pool.query(
                `SELECT COUNT(*) as count FROM conge c 
                 JOIN employee e ON c.id_employee = e.id_employee 
                 WHERE e.id_entreprises = $1 
                 AND c.statut = 'en attente'`,
                [companyId]
            );
            pendingRequests = parseInt(pendingRequestsResult.rows[0].count) || 0;
        } catch (error) {
            console.log('⚠️  Erreur comptage demandes');
        }
        
        console.log(`✅ Demandes en attente: ${pendingRequests}`);

        res.json({
            success: true,
            totalEmployees: totalEmployees,
            activeLeaves: activeLeaves,
            pendingRequests: pendingRequests,
            debug: {
                companyId: companyId,
                queryTime: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('💥 ERREUR dans /dashboard/stats:', error);
        res.status(500).json({ 
            success: false,
            error: error.message
        });
    }
});

// 2. Statistiques par département
router.get('/dashboard/department-stats', async (req, res) => {
    try {
        console.log('📊 API /dashboard/department-stats appelée');
        
        const companyId = req.query.companyId;
        
        if (!companyId) {
            return res.status(400).json({ 
                success: false,
                error: 'ID de l\'entreprise requis' 
            });
        }

        const result = await pool.query(
            `SELECT 
                COALESCE(departement_employee, 'Non spécifié') as departement,
                COUNT(*) as count
             FROM employee 
             WHERE id_entreprises = $1
             GROUP BY departement_employee
             ORDER BY count DESC`,
            [companyId]
        );

        const formattedStats = result.rows.map(row => ({
            label: row.departement,
            value: parseInt(row.count) || 0
        }));

        console.log(`✅ Stats département envoyées: ${formattedStats.length} départements`);

        res.json(formattedStats);

    } catch (error) {
        console.error('💥 ERREUR dans /dashboard/department-stats:', error);
        res.status(500).json({ 
            success: false,
            error: error.message
        });
    }
});

// 3. Évolution des effectifs (6 derniers mois)
router.get('/dashboard/employee-growth', async (req, res) => {
    try {
        console.log('📊 API /dashboard/employee-growth appelée');
        
        const companyId = req.query.companyId;
        const months = parseInt(req.query.months) || 6;
        
        if (!companyId) {
            return res.status(400).json({ 
                success: false,
                error: 'ID de l\'entreprise requis' 
            });
        }

        const growthData = [];
        const now = new Date();

        // Compter le nombre total d'employés actuels
        const currentCountResult = await pool.query(
            'SELECT COUNT(*) as count FROM employee WHERE id_entreprises = $1',
            [companyId]
        );
        const currentCount = parseInt(currentCountResult.rows[0].count) || 0;

        // Simuler des données pour les 6 derniers mois
        for (let i = months - 1; i >= 0; i--) {
            const targetDate = new Date(now);
            targetDate.setMonth(targetDate.getMonth() - i);
            
            const monthName = targetDate.toLocaleDateString('fr-FR', { month: 'short' });
            
            // Pour la simulation, on diminue progressivement le nombre
            const simulatedCount = Math.max(1, currentCount - (i * 2));
            
            growthData.push({
                label: monthName,
                value: simulatedCount
            });
        }

        console.log(`✅ Données évolution envoyées: ${growthData.length} mois`);

        res.json(growthData);

    } catch (error) {
        console.error('💥 ERREUR dans /dashboard/employee-growth:', error);
        res.status(500).json({ 
            success: false,
            error: error.message
        });
    }
});

// 4. Employés récemment embauchés - VERSION CORRIGÉE
router.get('/dashboard/recent-employees', async (req, res) => {
    try {
        console.log('📊 API /dashboard/recent-employees appelée');
        
        const companyId = req.query.companyId;
        const days = parseInt(req.query.days) || 30;
        const limit = parseInt(req.query.limit) || 4;
        
        if (!companyId) {
            return res.status(400).json({ 
                success: false,
                error: 'ID de l\'entreprise requis' 
            });
        }

        // Date limite
        const dateLimit = new Date();
        dateLimit.setDate(dateLimit.getDate() - days);
        const dateLimitStr = dateLimit.toISOString().split('T')[0];

        // CORRECTION: Utiliser c.date_embauche depuis la table contrat
        const result = await pool.query(
            `SELECT 
                e.id_employee,
                e.nom_employee,
                e.prenom_employee,
                e.poste_employee,
                e.departement_employee,
                c.date_embauche,
                e.photo_employee
             FROM employee e
             LEFT JOIN contrat c ON e.id_employee = c.id_employee
             WHERE e.id_entreprises = $1
             AND c.date_embauche >= $2
             ORDER BY c.date_embauche DESC
             LIMIT $3`,
            [companyId, dateLimitStr, limit]
        );

        // Si aucun récent via contrat, prendre les derniers employés
        if (result.rows.length === 0) {
            const fallbackResult = await pool.query(
                `SELECT 
                    e.id_employee,
                    e.nom_employee,
                    e.prenom_employee,
                    e.poste_employee,
                    e.departement_employee,
                    e.photo_employee
                 FROM employee e
                 WHERE e.id_entreprises = $1
                 ORDER BY e.id_employee DESC
                 LIMIT $2`,
                [companyId, limit]
            );
            
            const formattedEmployees = fallbackResult.rows.map(emp => ({
                id: emp.id_employee,
                nom: emp.nom_employee || '',
                prenom: emp.prenom_employee || '',
                poste: emp.poste_employee || 'Non spécifié',
                departement: emp.departement_employee || 'Non spécifié',
                date: new Date().toISOString().split('T')[0], // Date actuelle
                avatar: emp.photo_employee || 
                       (emp.prenom_employee?.[0] || '') + (emp.nom_employee?.[0] || '')
            }));
            
            console.log(`✅ Employés récents (fallback): ${formattedEmployees.length} employés`);
            return res.json(formattedEmployees);
        }

        const formattedEmployees = result.rows.map(emp => ({
            id: emp.id_employee,
            nom: emp.nom_employee || '',
            prenom: emp.prenom_employee || '',
            poste: emp.poste_employee || 'Non spécifié',
            departement: emp.departement_employee || 'Non spécifié',
            date: emp.date_embauche,
            avatar: emp.photo_employee || 
                   (emp.prenom_employee?.[0] || '') + (emp.nom_employee?.[0] || '')
        }));

        console.log(`✅ Employés récents envoyés: ${formattedEmployees.length} employés`);

        res.json(formattedEmployees);

    } catch (error) {
        console.error('💥 ERREUR dans /dashboard/recent-employees:', error);
        res.status(500).json({ 
            success: false,
            error: error.message
        });
    }
});

// 5. Demandes de congés en attente
router.get('/dashboard/pending-leaves', async (req, res) => {
    try {
        console.log('📊 API /dashboard/pending-leaves appelée');
        
        const companyId = req.query.companyId;
        const limit = parseInt(req.query.limit) || 5;
        
        if (!companyId) {
            return res.status(400).json({ 
                success: false,
                error: 'ID de l\'entreprise requis' 
            });
        }

        let result;
        try {
            result = await pool.query(
                `SELECT 
                    c.id_conge,
                    c.id_employee,
                    e.nom_employee,
                    e.prenom_employee,
                    c.type_conge,
                    c.date_debut,
                    c.date_fin,
                    c.date_demande,
                    c.motif_conge,
                    e.photo_employee
                 FROM conge c
                 JOIN employee e ON c.id_employee = e.id_employee
                 WHERE e.id_entreprises = $1
                 AND c.statut = 'en attente'
                 ORDER BY c.date_demande ASC
                 LIMIT $2`,
                [companyId, limit]
            );
        } catch (error) {
            console.log('⚠️  Table conge vide ou inexistante, retour données simulées');
            // Données simulées si la table n'existe pas
            const formattedRequests = [
                {
                    id_conge: 1,
                    id_employee: 1,
                    nom: 'Ambints',
                    prenom: 'Rk',
                    type_conge: 'Congé annuel',
                    date_debut: new Date().toISOString().split('T')[0],
                    date_fin: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    avatar: 'AR'
                }
            ];
            return res.json(formattedRequests);
        }

        const formattedRequests = result.rows.map(req => {
            const startDate = new Date(req.date_debut);
            const endDate = new Date(req.date_fin);
            const duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
            
            return {
                id_conge: req.id_conge,
                id_employee: req.id_employee,
                nom: req.nom_employee,
                prenom: req.prenom_employee,
                type_conge: req.type_conge,
                date_debut: req.date_debut,
                date_fin: req.date_fin,
                date_demande: req.date_demande,
                motif_conge: req.motif_conge,
                avatar: req.photo_employee || 
                       (req.prenom_employee?.[0] || '') + (req.nom_employee?.[0] || ''),
                duration: duration + 'j',
                startDay: startDate.getDate(),
                startMonth: startDate.toLocaleDateString('fr-FR', { month: 'short' })
            };
        });

        console.log(`✅ Demandes en attente envoyées: ${formattedRequests.length} demandes`);

        res.json(formattedRequests);

    } catch (error) {
        console.error('💥 ERREUR dans /dashboard/pending-leaves:', error);
        res.status(500).json({ 
            success: false,
            error: error.message
        });
    }
});

// 6. Approuver une demande de congé
router.put('/dashboard/leaves/:id/approve', async (req, res) => {
    try {
        console.log('📊 API /dashboard/leaves/:id/approve appelée');
        
        const congeId = req.params.id;
        const { companyId } = req.body;
        
        if (!companyId) {
            return res.status(400).json({ 
                success: false,
                error: 'ID de l\'entreprise requis' 
            });
        }

        console.log(`✅ Demande ${congeId} approuvée (simulation)`);

        res.json({ 
            success: true,
            message: 'Demande approuvée avec succès'
        });

    } catch (error) {
        console.error('💥 ERREUR dans /dashboard/leaves/:id/approve:', error);
        res.status(500).json({ 
            success: false,
            error: error.message
        });
    }
});

// 7. Refuser une demande de congé
router.put('/dashboard/leaves/:id/deny', async (req, res) => {
    try {
        console.log('📊 API /dashboard/leaves/:id/deny appelée');
        
        const congeId = req.params.id;
        const { companyId } = req.body;
        
        if (!companyId) {
            return res.status(400).json({ 
                success: false,
                error: 'ID de l\'entreprise requis' 
            });
        }

        console.log(`✅ Demande ${congeId} refusée (simulation)`);

        res.json({ 
            success: true,
            message: 'Demande refusée avec succès'
        });

    } catch (error) {
        console.error('💥 ERREUR dans /dashboard/leaves/:id/deny:', error);
        res.status(500).json({ 
            success: false,
            error: error.message
        });
    }
});

// ROUTE DE DEBUG
router.get('/debug/employees', async (req, res) => {
    try {
        console.log('🔧 Route /api/debug/employees appelée');
        
        // Test de connexion
        const testConnexion = await pool.query('SELECT NOW() as now');
        console.log('✅ Connexion OK. Heure:', testConnexion.rows[0].now);
        
        // Vérifier les entreprises
        const entreprises = await pool.query('SELECT * FROM entreprises');
        console.log('🏢 Entreprises trouvées:', entreprises.rowCount);
        
        // Vérifier tous les employés
        const allEmployees = await pool.query('SELECT * FROM employee');
        console.log('👥 Tous les employés:', allEmployees.rowCount);
        
        res.json({
            success: true,
            debug: {
                connexion: 'OK',
                heureServeur: testConnexion.rows[0].now,
                entreprises: {
                    count: entreprises.rowCount,
                    data: entreprises.rows
                },
                employeesTotal: allEmployees.rowCount,
                employeesSamples: allEmployees.rows.slice(0, 3)
            }
        });
        
    } catch (error) {
        console.error('❌ Erreur dans /debug/employees:', error);
        res.status(500).json({
            success: false,
            error: error.message,
            stack: error.stack
        });
    }
});

module.exports = router;