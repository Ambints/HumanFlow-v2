const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const pool = require('../config/db.config.js');

// ================================================
// ROUTES CRUD POUR LES EMPLOYÉS
// ================================================

// GET /api/employees - Récupérer tous les employés
router.get('/', authMiddleware, async (req, res) => {
    try {
        console.log('📊 GET /api/employees appelé');
        
        const entrepriseId = req.user?.id_entreprises || 1;
        console.log('🏢 Entreprise ID:', entrepriseId);
        
        const result = await pool.query(
            `SELECT e.*, c.type_contrat, c.statut as statut_contrat
             FROM employee e
             LEFT JOIN contrat c ON e.id_employee = c.id_employee
             WHERE e.id_entreprises = $1
             ORDER BY e.id_employee DESC`,
            [entrepriseId]
        );
        
        console.log(`✅ ${result.rows.length} employés trouvés`);
        
        const formattedEmployees = result.rows.map(emp => ({
            id: emp.id_employee,
            id_employee: emp.id_employee,
            nom_employee: emp.nom_employee,
            prenom_employee: emp.prenom_employee,
            name: `${emp.prenom_employee || ''} ${emp.nom_employee || ''}`.trim(),
            position: emp.poste_employee,
            poste_employee: emp.poste_employee,
            department: emp.departement_employee || emp.service_employee || 'Non spécifié',
            email: emp.email_employee,
            telephone_employee: emp.telephone_employee,
            hireDate: emp.date_embauche,
            date_embauche: emp.date_embauche,
            status: emp.statut_contrat === 'actif' ? 'active' : 'inactive',
            statut_contrat: emp.statut_contrat,
            type_contrat: emp.type_contrat,
            id_entreprises: emp.id_entreprises
        }));
        
        res.json({ 
            success: true, 
            data: formattedEmployees,
            count: formattedEmployees.length
        });
        
    } catch (error) {
        console.error('💥 ERREUR dans GET /api/employees:', error);
        res.status(500).json({ 
            success: false,
            error: error.message
        });
    }
});

// GET /api/employees/:id - Récupérer un employé par ID
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const employeeId = req.params.id;
        const entrepriseId = req.user?.id_entreprises || 1;
        
        const result = await pool.query(
            `SELECT e.*, c.type_contrat, c.statut as statut_contrat
             FROM employee e
             LEFT JOIN contrat c ON e.id_employee = c.id_employee
             WHERE e.id_employee = $1 AND e.id_entreprises = $2`,
            [employeeId, entrepriseId]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Employé non trouvé'
            });
        }
        
        res.json({
            success: true,
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('Erreur dans GET /api/employees/:id:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur serveur'
        });
    }
});

// POST /api/employees - VERSION CORRIGÉE pour votre schéma
router.post('/', authMiddleware, async (req, res) => {
    try {
        console.log('📝 POST /api/employees appelé');
        console.log('📦 Données reçues:', JSON.stringify(req.body, null, 2));
        
        const entrepriseId = req.user?.id_entreprises || 1;
        const employeeData = req.body;
        
        // Validation des données requises
        if (!employeeData.nom_employee || !employeeData.prenom_employee || !employeeData.email_employee) {
            return res.status(400).json({
                success: false,
                error: 'Nom, prénom et email sont obligatoires'
            });
        }
        
        console.log('🏢 Entreprise ID:', entrepriseId);
        
        // Vérifier si l'email existe déjà
        const checkEmail = await pool.query(
            'SELECT id_employee FROM employee WHERE email_employee = $1 AND id_entreprises = $2',
            [employeeData.email_employee, entrepriseId]
        );
        
        if (checkEmail.rows.length > 0) {
            return res.status(400).json({
                success: false,
                error: 'Cet email est déjà utilisé'
            });
        }
        
        // 1. Insérer l'employé (SANS date_embauche car elle est dans contrat)
        const employeeQuery = `
            INSERT INTO employee (
                id_entreprises,
                nom_employee, 
                prenom_employee, 
                date_naissance, 
                email_employee, 
                telephone_employee, 
                photo_employee,
                poste_employee, 
                service_employee, 
                departement_employee,
                adresse_employee,
                matricule_employee,
                num_cnss,
                num_cin
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            RETURNING id_employee
        `;
        
        const employeeValues = [
            entrepriseId,
            employeeData.nom_employee || '',
            employeeData.prenom_employee || '',
            employeeData.date_naissance || null,
            employeeData.email_employee || '',
            employeeData.telephone_employee || '',
            employeeData.photo_employee || null,
            employeeData.poste_employee || '',
            employeeData.service_employee || '',
            employeeData.departement_employee || '',
            employeeData.adresse_employee || '',
            employeeData.matricule_employee || '',
            employeeData.num_cnss || '',
            employeeData.num_cin || ''
        ];
        
        console.log('📝 Insertion employé...');
        console.log('📊 Valeurs:', employeeValues);
        
        const employeeResult = await pool.query(employeeQuery, employeeValues);
        const newEmployeeId = employeeResult.rows[0].id_employee;
        console.log('✅ Employé créé, ID:', newEmployeeId);
        
        // 2. Créer le contrat (date_embauche est ICI)
        let contratId = null;
        if (employeeData.type_contrat && employeeData.date_embauche) {
            const contratQuery = `
                INSERT INTO contrat (
                    id_employee, 
                    type_contrat, 
                    date_embauche, 
                    date_fin,
                    salaire_base, 
                    statut
                ) VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING id_contrat
            `;
            
            const contratValues = [
                newEmployeeId,
                employeeData.type_contrat || 'CDI',
                employeeData.date_embauche || new Date(),
                employeeData.date_fin || null,
                parseFloat(employeeData.salaire_base) || 0,
                employeeData.statut_contrat || 'actif'
            ];
            
            console.log('📝 Insertion contrat...');
            console.log('📊 Valeurs contrat:', contratValues);
            
            const contratResult = await pool.query(contratQuery, contratValues);
            contratId = contratResult.rows[0].id_contrat;
            console.log('✅ Contrat créé, ID:', contratId);
        }
        
        // 3. Récupérer l'employé complet avec son contrat
        const fullEmployeeResult = await pool.query(
            `SELECT 
                e.*,
                c.id_contrat,
                c.type_contrat,
                c.date_embauche,
                c.date_fin,
                c.salaire_base,
                c.statut as statut_contrat
             FROM employee e
             LEFT JOIN contrat c ON e.id_employee = c.id_employee
             WHERE e.id_employee = $1`,
            [newEmployeeId]
        );
        
        res.status(201).json({
            success: true,
            message: 'Employé créé avec succès',
            data: fullEmployeeResult.rows[0]
        });
        
    } catch (error) {
        console.error('💥 ERREUR dans POST /api/employees:', error);
        console.error('Stack:', error.stack);
        
        res.status(500).json({
            success: false,
            error: error.message,
            details: 'Erreur lors de la création de l\'employé'
        });
    }
});
// PUT /api/employees/:id - Mettre à jour un employé
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const entrepriseId = req.user?.id_entreprises || 1;
        const updateData = req.body;
        
        // Vérifier que l'employé existe
        const checkResult = await pool.query(
            'SELECT * FROM employee WHERE id_employee = $1 AND id_entreprises = $2',
            [id, entrepriseId]
        );
        
        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Employé non trouvé'
            });
        }
        
        const result = await pool.query(
            `UPDATE employee SET 
                nom_employee = $1,
                prenom_employee = $2,
                email_employee = $3,
                telephone_employee = $4,
                poste_employee = $5,
                departement_employee = $6
             WHERE id_employee = $7 AND id_entreprises = $8
             RETURNING *`,
            [
                updateData.nom_employee,
                updateData.prenom_employee,
                updateData.email_employee,
                updateData.telephone_employee,
                updateData.poste_employee,
                updateData.departement_employee,
                id,
                entrepriseId
            ]
        );
        
        res.json({
            success: true,
            message: 'Employé mis à jour avec succès',
            data: result.rows[0]
        });
        
    } catch (error) {
        console.error('Erreur dans PUT /api/employees/:id:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur serveur'
        });
    }
});

// DELETE /api/employees/:id - Supprimer un employé
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const entrepriseId = req.user?.id_entreprises || 1;
        
        // Vérifier que l'employé existe
        const checkResult = await pool.query(
            'SELECT * FROM employee WHERE id_employee = $1 AND id_entreprises = $2',
            [id, entrepriseId]
        );
        
        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Employé non trouvé'
            });
        }
        
        await pool.query(
            'DELETE FROM employee WHERE id_employee = $1 AND id_entreprises = $2',
            [id, entrepriseId]
        );
        
        res.json({
            success: true,
            message: 'Employé supprimé avec succès'
        });
        
    } catch (error) {
        console.error('Erreur dans DELETE /api/employees/:id:', error);
        res.status(500).json({
            success: false,
            error: 'Erreur serveur'
        });
    }
});

module.exports = router;