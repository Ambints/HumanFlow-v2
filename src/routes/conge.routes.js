// conge.routes.js ou dans votre routeur principal

// Import des modèles
const CongeModel = require('../models/conge.model');
const EmployeeModel = require('../models/employee.model');

// Endpoint pour les congés actifs aujourd'hui
router.get('/conges/active', authMiddleware, async (req, res) => {
    try {
        const companyId = req.user.companyId || req.user.id_entreprises || req.query.companyId;
        const today = req.query.date || new Date().toISOString().split('T')[0];
        
        if (!companyId) {
            return res.status(400).json({ error: 'ID de l\'entreprise requis' });
        }
        
        const activeLeaves = await CongeModel.count({
            include: [{
                model: EmployeeModel,
                where: { id_entreprises: companyId }
            }],
            where: {
                date_debut: { [Sequelize.Op.lte]: today },
                date_fin: { [Sequelize.Op.gte]: today },
                statut: 'approuvé'
            }
        });
        
        res.json({ count: activeLeaves });
    } catch (error) {
        console.error('Erreur active leaves:', error);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint pour le nombre de demandes en attente
router.get('/conges/pending/count', authMiddleware, async (req, res) => {
    try {
        const companyId = req.user.companyId || req.user.id_entreprises || req.query.companyId;
        
        if (!companyId) {
            return res.status(400).json({ error: 'ID de l\'entreprise requis' });
        }
        
        const pendingCount = await CongeModel.count({
            include: [{
                model: EmployeeModel,
                where: { id_entreprises: companyId }
            }],
            where: {
                statut: 'en attente'
            }
        });
        
        res.json({ count: pendingCount });
    } catch (error) {
        console.error('Erreur pending count:', error);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint pour la liste des demandes en attente
router.get('/conges/pending/list', authMiddleware, async (req, res) => {
    try {
        const companyId = req.user.companyId || req.user.id_entreprises || req.query.companyId;
        const limit = parseInt(req.query.limit) || 5;
        
        if (!companyId) {
            return res.status(400).json({ error: 'ID de l\'entreprise requis' });
        }
        
        const pendingRequests = await CongeModel.findAll({
            include: [{
                model: EmployeeModel,
                attributes: ['id_employee', 'nom_employee', 'prenom_employee', 'photo_employee'],
                where: { id_entreprises: companyId }
            }],
            where: {
                statut: 'en attente'
            },
            order: [['date_demande', 'ASC']],
            limit: limit
        });
        
        const formattedRequests = pendingRequests.map(req => ({
            id_conge: req.id_conge,
            id_employee: req.id_employee,
            nom: req.Employee.nom_employee,
            prenom: req.Employee.prenom_employee,
            type_conge: req.type_conge,
            date_debut: req.date_debut,
            date_fin: req.date_fin,
            date_demande: req.date_demande,
            motif_conge: req.motif_conge,
            avatar: req.Employee.photo_employee || 
                   (req.Employee.prenom_employee?.[0] || '') + (req.Employee.nom_employee?.[0] || ''),
            duration: Math.ceil((new Date(req.date_fin) - new Date(req.date_debut)) / (1000 * 60 * 60 * 24)) + 1 + 'j'
        }));
        
        res.json(formattedRequests);
    } catch (error) {
        console.error('Erreur pending list:', error);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint pour approuver une demande de congé
router.put('/conges/:id/approve', authMiddleware, async (req, res) => {
    try {
        const congeId = req.params.id;
        
        // Vérifier que la demande existe
        const conge = await CongeModel.findByPk(congeId, {
            include: [{
                model: EmployeeModel,
                attributes: ['id_entreprises']
            }]
        });
        
        if (!conge) {
            return res.status(404).json({ error: 'Demande de congé non trouvée' });
        }
        
        // Vérifier les permissions
        const userCompanyId = req.user.companyId || req.user.id_entreprises;
        if (conge.Employee.id_entreprises !== userCompanyId) {
            return res.status(403).json({ error: 'Accès non autorisé' });
        }
        
        // Mettre à jour le statut
        await conge.update({
            statut: 'approuvé',
            updatedAt: new Date()
        });
        
        res.json({ 
            message: 'Demande approuvée avec succès',
            conge: {
                id: conge.id_conge,
                statut: conge.statut
            }
        });
    } catch (error) {
        console.error('Erreur approve leave:', error);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint pour refuser une demande de congé
router.put('/conges/:id/deny', authMiddleware, async (req, res) => {
    try {
        const congeId = req.params.id;
        
        // Vérifier que la demande existe
        const conge = await CongeModel.findByPk(congeId, {
            include: [{
                model: EmployeeModel,
                attributes: ['id_entreprises']
            }]
        });
        
        if (!conge) {
            return res.status(404).json({ error: 'Demande de congé non trouvée' });
        }
        
        // Vérifier les permissions
        const userCompanyId = req.user.companyId || req.user.id_entreprises;
        if (conge.Employee.id_entreprises !== userCompanyId) {
            return res.status(403).json({ error: 'Accès non autorisé' });
        }
        
        // Mettre à jour le statut
        await conge.update({
            statut: 'refusé',
            updatedAt: new Date()
        });
        
        res.json({ 
            message: 'Demande refusée avec succès',
            conge: {
                id: conge.id_conge,
                statut: conge.statut
            }
        });
    } catch (error) {
        console.error('Erreur deny leave:', error);
        res.status(500).json({ error: error.message });
    }
});