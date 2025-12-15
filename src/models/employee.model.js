const pool = require('../config/db.config.js');

class Employee {
    // Récupérer tous les employés
    static async getAll(entrepriseId) {
        try {
            const query = `
                SELECT 
                    e.*,
                    c.type_contrat,
                    c.salaire_base,
                    c.statut as statut_contrat,
                    c.date_embauche,
                    CASE 
                        WHEN c.statut = 'actif' THEN 'active'
                        ELSE 'inactive'
                    END as status
                FROM employee e
                LEFT JOIN contrat c ON e.id_employee = c.id_employee
                WHERE e.id_entreprises = $1
                ORDER BY e.id_employee DESC
            `;
            const result = await pool.query(query, [entrepriseId]);
            return result.rows;
        } catch (error) {
            console.error('Erreur dans Employee.getAll:', error);
            throw error;
        }
    }

    // Récupérer un employé par ID
    static async getById(id, entrepriseId) {
        try {
            const query = `
                SELECT 
                    e.*,
                    c.type_contrat,
                    c.date_embauche,
                    c.date_fin,
                    c.salaire_base,
                    c.statut as statut_contrat,
                    s.jours_acquis,
                    s.jours_utilises
                FROM employee e
                LEFT JOIN contrat c ON e.id_employee = c.id_employee
                LEFT JOIN solde_conge s ON e.id_employee = s.id_employee 
                    AND s.annee = EXTRACT(YEAR FROM CURRENT_DATE)
                WHERE e.id_employee = $1 AND e.id_entreprises = $2
            `;
            const result = await pool.query(query, [id, entrepriseId]);
            return result.rows[0];
        } catch (error) {
            console.error('Erreur dans Employee.getById:', error);
            throw error;
        }
    }

    // Créer un nouvel employé avec transaction
    static async create(employeeData) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            
            // 1. Insérer l'employé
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
                RETURNING *
            `;
            
            const employeeValues = [
                employeeData.id_entreprises,
                employeeData.nom_employee,
                employeeData.prenom_employee,
                employeeData.date_naissance || null,
                employeeData.email_employee,
                employeeData.telephone_employee || null,
                employeeData.photo_employee || null,
                employeeData.poste_employee,
                employeeData.service_employee || null,
                employeeData.departement_employee || null,
                employeeData.adresse_employee || null,
                employeeData.matricule_employee || null,
                employeeData.num_cnss || null,
                employeeData.num_cin || null
            ];
            
            const employeeResult = await client.query(employeeQuery, employeeValues);
            const newEmployee = employeeResult.rows[0];
            
            // 2. Créer le contrat associé
            if (employeeData.type_contrat) {
                const contratQuery = `
                    INSERT INTO contrat (
                        id_employee, 
                        type_contrat, 
                        date_embauche, 
                        date_fin,
                        salaire_base, 
                        statut
                    ) VALUES ($1, $2, $3, $4, $5, $6)
                `;
                
                const contratValues = [
                    newEmployee.id_employee,
                    employeeData.type_contrat,
                    employeeData.date_embauche || new Date().toISOString().split('T')[0],
                    employeeData.date_fin || null,
                    employeeData.salaire_base || 0,
                    employeeData.statut_contrat || 'actif'
                ];
                
                await client.query(contratQuery, contratValues);
            }
            
            // 3. Créer le solde de congés
            const soldeQuery = `
                INSERT INTO solde_conge (id_employee, annee, jours_acquis, jours_utilises)
                VALUES ($1, $2, $3, $4)
            `;
            
            const currentYear = new Date().getFullYear();
            await client.query(soldeQuery, [
                newEmployee.id_employee,
                currentYear,
                25, // Jours acquis par défaut
                0   // Jours utilisés
            ]);
            
            await client.query('COMMIT');
            return newEmployee;
            
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('Erreur dans Employee.create:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    // Mettre à jour un employé
    static async update(id, employeeData) {
        try {
            const fields = [];
            const values = [];
            let paramCount = 1;

            // Construire dynamiquement la requête
            for (const [key, value] of Object.entries(employeeData)) {
                if (value !== undefined && key !== 'id_employee' && key !== 'id_entreprises') {
                    fields.push(`${key} = $${paramCount}`);
                    values.push(value);
                    paramCount++;
                }
            }

            if (fields.length === 0) {
                throw new Error('Aucune donnée à mettre à jour');
            }

            values.push(id);
            const query = `
                UPDATE employee 
                SET ${fields.join(', ')}
                WHERE id_employee = $${paramCount}
                RETURNING *
            `;

            const result = await pool.query(query, values);
            return result.rows[0];
        } catch (error) {
            console.error('Erreur dans Employee.update:', error);
            throw error;
        }
    }

    // Supprimer un employé avec transaction
    static async delete(id, entrepriseId) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            
            // Vérifier que l'employé existe
            const checkQuery = `
                SELECT id_employee FROM employee 
                WHERE id_employee = $1 AND id_entreprises = $2
            `;
            const checkResult = await client.query(checkQuery, [id, entrepriseId]);
            
            if (checkResult.rows.length === 0) {
                await client.query('ROLLBACK');
                return null;
            }
            
            // Supprimer les dépendances
            await client.query('DELETE FROM presence WHERE id_employee = $1', [id]);
            await client.query('DELETE FROM conge WHERE id_employee = $1', [id]);
            await client.query('DELETE FROM solde_conge WHERE id_employee = $1', [id]);
            await client.query('DELETE FROM contrat WHERE id_employee = $1', [id]);
            
            // Supprimer l'employé
            const deleteQuery = `
                DELETE FROM employee 
                WHERE id_employee = $1 
                RETURNING *
            `;
            const result = await client.query(deleteQuery, [id]);
            
            await client.query('COMMIT');
            return result.rows[0];
            
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('Erreur dans Employee.delete:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    // Rechercher des employés
    static async search(entrepriseId, searchTerm) {
        try {
            const query = `
                SELECT 
                    e.*,
                    c.type_contrat,
                    c.statut as statut_contrat,
                    c.date_embauche,
                    CASE 
                        WHEN c.statut = 'actif' THEN 'active'
                        ELSE 'inactive'
                    END as status
                FROM employee e
                LEFT JOIN contrat c ON e.id_employee = c.id_employee
                WHERE e.id_entreprises = $1 AND (
                    e.nom_employee ILIKE $2 OR
                    e.prenom_employee ILIKE $2 OR
                    e.email_employee ILIKE $2 OR
                    e.poste_employee ILIKE $2 OR
                    e.departement_employee ILIKE $2 OR
                    e.matricule_employee ILIKE $2 OR
                    e.num_cin ILIKE $2
                )
                ORDER BY e.id_employee DESC
            `;
            const result = await pool.query(query, [entrepriseId, `%${searchTerm}%`]);
            return result.rows;
        } catch (error) {
            console.error('Erreur dans Employee.search:', error);
            throw error;
        }
    }

    // Compter les employés par statut
    static async getStats(entrepriseId) {
        try {
            // Total employés
            const totalQuery = `
                SELECT COUNT(*) as count 
                FROM employee 
                WHERE id_entreprises = $1
            `;
            const totalResult = await pool.query(totalQuery, [entrepriseId]);
            const total = parseInt(totalResult.rows[0].count) || 0;
            
            // Employés actifs
            const activeQuery = `
                SELECT COUNT(DISTINCT e.id_employee) as count
                FROM employee e
                LEFT JOIN contrat c ON e.id_employee = c.id_employee
                WHERE e.id_entreprises = $1 
                AND (c.statut IS NULL OR c.statut = 'actif')
            `;
            const activeResult = await pool.query(activeQuery, [entrepriseId]);
            const active = parseInt(activeResult.rows[0].count) || 0;
            
            // Nouveaux employés (30 derniers jours)
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            
            const newQuery = `
                SELECT COUNT(DISTINCT e.id_employee) as count
                FROM employee e
                LEFT JOIN contrat c ON e.id_employee = c.id_employee
                WHERE e.id_entreprises = $1 
                AND c.date_embauche >= $2
            `;
            const newResult = await pool.query(newQuery, [
                entrepriseId, 
                thirtyDaysAgo.toISOString().split('T')[0]
            ]);
            const newCount = parseInt(newResult.rows[0].count) || 0;
            
            // Taux de rétention (simplifié)
            const retentionRate = total > 0 ? Math.round((active / total) * 100) : 0;
            
            return {
                total,
                active,
                new: newCount,
                retentionRate
            };
        } catch (error) {
            console.error('Erreur dans Employee.getStats:', error);
            throw error;
        }
    }
}

module.exports = Employee;