const EmployeeModel = require('../models/employee.model');

class EmployeeController {
    // GET /api/employees - Récupérer tous les employés
static async getAll(req, res) {
        try {
            console.log('🚀 =========== GET /api/employees ===========');
            console.log('📋 Headers:', JSON.stringify(req.headers, null, 2));
            console.log('👤 User object:', req.user);
            console.log('🔍 req.user?.id_entreprises:', req.user?.id_entreprises);
            
            // Récupérer l'ID de l'entreprise depuis le middleware d'authentification
            let entrepriseId = req.user?.id_entreprises || 1;
            console.log('🏢 Entreprise ID à utiliser:', entrepriseId);
            
            // Test direct avec la base pour voir les entreprises disponibles
            try {
                const pool = require('../config/db.config.js');
                const entreprises = await pool.query('SELECT * FROM entreprises');
                console.log(`📊 Entreprises dans la base (${entreprises.rowCount}):`);
                entreprises.rows.forEach((ent, i) => {
                    console.log(`   ${i+1}. ID: ${ent.id_entreprises}, Nom: ${ent.nom_entreprises}`);
                });
                
                // Si l'entreprise ID n'existe pas, utiliser la première
                const entrepriseExists = entreprises.rows.find(e => e.id_entreprises === entrepriseId);
                if (!entrepriseExists && entreprises.rows.length > 0) {
                    entrepriseId = entreprises.rows[0].id_entreprises;
                    console.log(`⚠️  Entreprise ID ${req.user?.id_entreprises} non trouvée. Utilisation: ${entrepriseId}`);
                }
            } catch (dbError) {
                console.error('❌ Erreur vérification entreprises:', dbError.message);
            }
            
            console.log(`🔍 Récupération employés pour entreprise ID: ${entrepriseId}`);
            const employees = await EmployeeModel.getAll(entrepriseId);
            console.log(`✅ ${employees.length} employés récupérés`);
            
            if (employees.length === 0) {
                console.log('⚠️  Aucun employé trouvé. Test sans filtre entreprise...');
                
                // Test sans filtre pour voir tous les employés
                try {
                    const pool = require('../config/db.config.js');
                    const allEmployees = await pool.query(`
                        SELECT 
                            e.*,
                            c.type_contrat,
                            c.salaire_base,
                            c.statut as statut_contrat,
                            c.date_embauche
                        FROM employee e
                        LEFT JOIN contrat c ON e.id_employee = c.id_employee
                        ORDER BY e.id_employee DESC
                    `);
                    
                    console.log(`📊 ${allEmployees.rowCount} employés sans filtre entreprise`);
                    if (allEmployees.rowCount > 0) {
                        console.log('🔍 Détails des premiers employés:');
                        allEmployees.rows.slice(0, 3).forEach((emp, i) => {
                            console.log(`   ${i+1}. ID: ${emp.id_employee}, Nom: ${emp.nom_employee} ${emp.prenom_employee}`);
                            console.log(`      Entreprise ID: ${emp.id_entreprises}, Email: ${emp.email_employee}`);
                        });
                    }
                } catch (error) {
                    console.error('❌ Erreur récupération sans filtre:', error.message);
                }
            }
            
            // Formatage des données pour le frontend
            const formattedEmployees = employees.map(emp => ({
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
                hireDate: emp.date_embauche ? 
                    new Date(emp.date_embauche).toLocaleDateString('fr-FR') : 'Non spécifié',
                date_embauche: emp.date_embauche,
                status: emp.status || (emp.statut_contrat === 'actif' ? 'active' : 'inactive'),
                statut_contrat: emp.statut_contrat,
                initials: `${emp.prenom_employee?.[0] || ''}${emp.nom_employee?.[0] || ''}`.toUpperCase() || '??',
                type_contrat: emp.type_contrat,
                salaire_base: emp.salaire_base,
                // Ajouter pour debug
                id_entreprises: emp.id_entreprises,
                debug_info: `Entreprise: ${emp.id_entreprises}`
            }));
            
            console.log(`📤 Envoi ${formattedEmployees.length} employés formatés au frontend`);
            
            res.json({ 
                success: true, 
                data: formattedEmployees,
                count: formattedEmployees.length,
                debug: {
                    entrepriseIdUsed: entrepriseId,
                    userProvided: req.user?.id_entreprises,
                    rawCount: employees.length
                }
            });
            
        } catch (error) {
            console.error('💥 ERREUR dans EmployeeController.getAll:', error);
            console.error('Stack:', error.stack);
            res.status(500).json({ 
                success: false, 
                error: 'Erreur serveur',
                message: error.message,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
            });
        }
    }

    // GET /api/employees/stats - Récupérer les statistiques
    static async getStats(req, res) {
        try {
            console.log('GET /api/employees/stats appelé');
            
            const entrepriseId = req.user?.id_entreprises || 1;
            const stats = await EmployeeModel.getStats(entrepriseId);
            
            res.json({
                success: true,
                data: {
                    totalEmployees: stats.total,
                    activeEmployees: stats.active,
                    newEmployees: stats.new,
                    retentionRate: stats.retentionRate
                }
            });
            
        } catch (error) {
            console.error('Erreur dans EmployeeController.getStats:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur serveur'
            });
        }
    }

    // GET /api/employees/search - Rechercher des employés
    static async search(req, res) {
        try {
            const { q } = req.query;
            const entrepriseId = req.user?.id_entreprises || 1;
            
            if (!q || q.trim() === '') {
                // Si pas de recherche, retourner tous les employés
                return EmployeeController.getAll(req, res);
            }
            
            const employees = await EmployeeModel.search(entrepriseId, q);
            
            // Formater les résultats
            const formattedResults = employees.map(emp => ({
                id: emp.id_employee,
                name: `${emp.prenom_employee} ${emp.nom_employee}`,
                position: emp.poste_employee,
                department: emp.departement_employee || emp.service_employee || 'Non spécifié',
                email: emp.email_employee,
                status: emp.statut_contrat === 'actif' ? 'active' : 'inactive',
                contratType: emp.type_contrat
            }));
            
            res.json({
                success: true,
                data: formattedResults,
                count: formattedResults.length,
                searchTerm: q
            });
            
        } catch (error) {
            console.error('Erreur dans EmployeeController.search:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur serveur'
            });
        }
    }

    // GET /api/employees/:id - Récupérer un employé par ID
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const entrepriseId = req.user?.id_entreprises || 1;
            
            const employee = await EmployeeModel.getById(id, entrepriseId);
            
            if (!employee) {
                return res.status(404).json({
                    success: false,
                    error: 'Employé non trouvé'
                });
            }
            
            res.json({
                success: true,
                data: employee
            });
            
        } catch (error) {
            console.error('Erreur dans EmployeeController.getById:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur serveur'
            });
        }
    }

    // POST /api/employees - Créer un nouvel employé
    static async create(req, res) {
        try {
            const entrepriseId = req.user?.id_entreprises || 1;
            const employeeData = {
                ...req.body,
                id_entreprises: entrepriseId
            };
            
            console.log('Création employé:', employeeData);
            const newEmployee = await EmployeeModel.create(employeeData);
            
            res.status(201).json({
                success: true,
                message: 'Employé créé avec succès',
                data: newEmployee
            });
            
        } catch (error) {
            console.error('Erreur dans EmployeeController.create:', error);
            
            if (error.code === '23505') { // Violation contrainte unique
                res.status(400).json({
                    success: false,
                    error: 'Cet email est déjà utilisé'
                });
            } else {
                res.status(500).json({
                    success: false,
                    error: 'Erreur serveur'
                });
            }
        }
    }

    // PUT /api/employees/:id - Mettre à jour un employé
    static async update(req, res) {
        try {
            const { id } = req.params;
            const entrepriseId = req.user?.id_entreprises || 1;
            
            // Vérifier que l'employé existe
            const existingEmployee = await EmployeeModel.getById(id, entrepriseId);
            if (!existingEmployee) {
                return res.status(404).json({
                    success: false,
                    error: 'Employé non trouvé'
                });
            }
            
            const updatedEmployee = await EmployeeModel.update(id, req.body);
            
            res.json({
                success: true,
                message: 'Employé mis à jour avec succès',
                data: updatedEmployee
            });
            
        } catch (error) {
            console.error('Erreur dans EmployeeController.update:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur serveur'
            });
        }
    }

    // DELETE /api/employees/:id - Supprimer un employé
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const entrepriseId = req.user?.id_entreprises || 1;
            
            const deletedEmployee = await EmployeeModel.delete(id, entrepriseId);
            
            if (!deletedEmployee) {
                return res.status(404).json({
                    success: false,
                    error: 'Employé non trouvé'
                });
            }
            
            res.json({
                success: true,
                message: 'Employé supprimé avec succès',
                data: deletedEmployee
            });
            
        } catch (error) {
            console.error('Erreur dans EmployeeController.delete:', error);
            res.status(500).json({
                success: false,
                error: 'Erreur serveur'
            });
        }
    }
}

module.exports = EmployeeController;