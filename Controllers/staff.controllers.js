import Staff from "../models/Staff.js";
import User from "../models/User.js";
import Department from "../models/Departement.js";
import dayjs from "dayjs";
import Evaluation from "../models/Evaluation.js";



export const createStaff = async (req, res) => {
  try {
    const { role, id: userId } = req.user;
    console.log("🔑 Utilisateur connecté :", { role, id: userId });

    const {
      nom,
      prenom,
      email,
      poste,
      departement,
      typeContrat,
      dateEmbauche,
      dateFinContrat,
      dateDebutStage,
      dateFinStage,
    } = req.body;

    console.log("📥 Données reçues du frontend :", req.body);

    // Vérification des champs requis généraux
    if (!nom || !email || !poste || !departement || !typeContrat) {
      console.warn("⚠️ Champs requis manquants :", { nom, email, poste, departement, typeContrat });
      return res.status(400).json({ message: "Champs requis manquants." });
    }

    // Vérification des dates selon le type de contrat
    switch (typeContrat) {
      case "CDI":
        if (!dateEmbauche) {
          console.warn("⚠️ Date d'embauche manquante pour un CDI");
          return res.status(400).json({ message: "Date d'embauche requise pour un CDI." });
        }
        break;

      case "CDD":
        if (!dateEmbauche || !dateFinContrat) {
          console.warn("⚠️ Dates manquantes pour un CDD :", { dateEmbauche, dateFinContrat });
          return res.status(400).json({ message: "Date d'embauche et de fin de contrat requises pour un CDD." });
        }
        break;

      case "stage":
        if (!dateDebutStage || !dateFinStage) {
          console.warn("⚠️ Dates manquantes pour un stage :", { dateDebutStage, dateFinStage });
          return res.status(400).json({ message: "Date de début et de fin de stage requises pour un stagiaire." });
        }
        break;

      default:
        console.warn("⚠️ Type de contrat inconnu :", typeContrat);
        return res.status(400).json({ message: "Type de contrat invalide." });
    }

    // Récupérer le département
    console.log("🔎 Recherche du département :", departement);
    const department = await Department.findById(departement);
    if (!department) {
      console.error("❌ Département introuvable :", departement);
      return res.status(404).json({ message: "Département introuvable" });
    }
    console.log("✅ Département trouvé :", department);

    const managerId = department.managerId;
    const responsableId = role === "RH" ? userId : null; // <-- correction ici
    console.log("👔 Attribution des responsables :", { managerId, responsableId });

    // Construire le staff
    const newStaff = new Staff({
      nom,
      prenom,
      email,
      poste,
      departement: department._id, // <-- correction ici
      typeContrat,
      managerId,
      responsableId,
    });

    // Attribution des dates selon le type de contrat
    if (typeContrat === "CDI" || typeContrat === "CDD") {
      newStaff.dateEmbauche = new Date(dateEmbauche);
      console.log("📅 Date d'embauche :", newStaff.dateEmbauche);
      if (typeContrat === "CDD") {
        newStaff.dateFinContrat = new Date(dateFinContrat);
        console.log("📅 Date de fin de contrat :", newStaff.dateFinContrat);
      }
    } else if (typeContrat === "stage") {
      newStaff.dateDebutStage = new Date(dateDebutStage);
      newStaff.dateFinStage = new Date(dateFinStage);
      console.log("📅 Stage du", newStaff.dateDebutStage, "au", newStaff.dateFinStage);
    }

    console.log("🆕 Nouveau staff construit :", newStaff);

    await newStaff.save();
    console.log("✅ Staff sauvegardé avec succès :", newStaff._id);

    res.status(201).json({ message: "Staff ajouté avec succès", staff: newStaff });
  } catch (err) {
    console.error("❌ Erreur création staff :", err);
    res.status(500).json({ message: "Erreur création staff", error: err.message });
  }
};




// Mettre à jour un membre du staff 
export const updateStaff = async (req, res) => {
  try {
    console.log("=== UPDATE STAFF ===");
    console.log("ID du staff :", req.params.id);
    console.log("Corps de la requête :", req.body);

    const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!staff) {
      console.warn("Staff non trouvé pour l'ID :", req.params.id);
      return res.status(404).json({ message: "Staff non trouvé" });
    }

    console.log("Mise à jour réussie pour le staff :", staff);
    res.json({ message: "Mise à jour réussie", staff });
  } catch (err) {
    console.error("Erreur lors de la mise à jour :", err);
    res.status(500).json({ message: "Erreur mise à jour", error: err.message });
  }
};


// Supprimer un membre
export const deleteStaff = async (req, res) => {
  try {
    const deleted = await Staff.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Staff non trouvé" });

    res.json({ message: "Staff supprimé avec succès" });
  } catch (err) {
    res.status(500).json({ message: "Erreur suppression staff", error: err.message });
  }
};

// Récupérer tous les membres (admin uniquement ou RH)
export const getAllStaffs = async (req, res) => {
  try {
    const staffs = await Staff.find()
      .populate("departement")
      .populate({ path: "managerId", select: "nom prenom" }) // On récupère le manager
      .sort({ createdAt: -1 });

    res.json(staffs);
  } catch (err) {
    res.status(500).json({ message: "Erreur récupération staff", error: err.message });
  }
};


// Récupérer un membre du staff par ID avec logs

export const getStaffById = async (req, res) => {
  const { staffId } = req.params;

  try {
    const staff = await Staff.findById(staffId)
      .populate({ path: "departement", select: "name" })
      .populate({ path: "managerId", select: "nom prenom" }) // On récupère le manager
      .lean();

    if (!staff) {
      return res.status(404).json({ message: "Staff non trouvé" });
    }

    // On ajoute des champs lisibles
    return res.status(200).json({
      ...staff,
      departementNom: staff.departement?.name || "",
      managerNom: staff.managerId ? `${staff.managerId.nom} ${staff.managerId.prenom}` : "",
    });
  } catch (err) {
    console.error("Erreur lors de la récupération du staff :", err);
    return res.status(500).json({
      message: "Erreur récupération staff",
      error: err.message,
    });
  }
};






// Récupérer le staff d'un responsable RH
export const getStaffByResponsable = async (req, res) => {
  try {
    const { _id } = req.user;
    const staffs = await Staff.find({ responsableId: _id }).sort({ nom: 1 });
    res.json(staffs);
  } catch (err) {
    res.status(500).json({ message: "Erreur récupération staff RH", error: err.message });
  }
};

// Staff filtré pour le manager (par département)
export const getStaffByManager = async (req, res) => {
  try {
    const { id: _id, role } = req.user;
    console.log("req.user =", req.user);

    if (role !== "Manager") {
      console.warn(`Accès refusé pour l'utilisateur ID: ${_id} avec rôle: ${role}`);
      return res.status(403).json({ message: "Accès non autorisé" });
    }

    // Récupération des collaborateurs du manager
    const staffs = await Staff.find({ managerId: _id })
      .populate('departement', 'name description')
      .sort({ nom: 1 });

    console.log(`${staffs.length} staff(s) trouvé(s) pour le manager ID: ${_id}`);
    staffs.forEach(s => {
      console.log(`- Staff: ${s.nom} ${s.prenom}, Département: ${s.departement ? s.departement.name : "Non renseigné"}, Statut: ${s.statutEvaluation}`);
    });

    // S'assurer que statutEvaluation existe pour chaque staff (si tu as un champ en base)
    const staffsWithStatus = staffs.map(s => ({
      _id: s._id,
      nom: s.nom,
      prenom: s.prenom,
      poste: s.poste,
      dateFinContrat: s.dateFinContrat,
      departement: s.departement || null,
      statutEvaluation: s.statutEvaluation || "En attente", // valeur par défaut si jamais manquant
    }));

    res.status(200).json(staffsWithStatus);

  } catch (error) {
    console.error("Erreur lors de la récupération du staff :", error);
    res.status(500).json({ message: "Erreur lors de la récupération du staff" });
  }
};


export const getStaffByDepartment = async (req, res) => {
  const managerId = req.user.id;

  try {
    // Récupérer les départements gérés par ce manager
    const departments = await Department.find({ managerId });
    const departmentIds = departments.map(dep => dep._id);

    console.log(`Départements trouvés : ${departments.map(d => d.name).join(", ")}`);

    // Récupérer les staffs de ces départements
   const staffs = await Staff.find({ departement: { $in: departmentIds } })
  .populate('departement', 'name');

    console.log(`${staffs.length} staff(s) trouvé(s) pour le manager ${managerId}`);
    res.status(200).json(staffs);
  } catch (error) {
    console.error("Erreur :", error);
    res.status(500).json({ message: "Erreur interne serveur" });
  }
};


export const getStats = async (req, res) => {
  console.log("[getStats] Démarrage de la récupération des statistiques");

  try {
    // Dates du mois courant
    const startOfMonth = dayjs().startOf("month").toDate();
    const endOfMonth = dayjs().endOf("month").toDate();

    // Nombre total de staff
    const totalStaff = await Staff.countDocuments();
    console.log(`[getStats] Nombre total de staff : ${totalStaff}`);

    // Nombre de nouveaux employés ce mois-ci
    const nouveauxEmployes = await Staff.countDocuments({
      hireDate: { $gte: startOfMonth, $lte: endOfMonth }
    });
    console.log(`[getStats] Nouveaux employés ce mois : ${nouveauxEmployes}`);

    // Nombre d'évaluations ce mois-ci
    const evaluationsCeMois = await Evaluation.countDocuments({
      date: { $gte: startOfMonth, $lte: endOfMonth }
    });
    console.log(`[getStats] Nombre d'évaluations ce mois : ${evaluationsCeMois}`);

    // Contrats expirants dans les 30 prochains jours
    const contratsExpirants = await Staff.find({
      dateFinContrat: {
        $gte: new Date(),
        $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }
    });
    console.log(`[getStats] Contrats expirants dans 30 jours : ${contratsExpirants.length}`);

    // Statistiques par département
    const parDepartement = await Staff.aggregate([
      { $group: { _id: "$departement", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "departments",
          localField: "_id",
          foreignField: "_id",
          as: "departementInfo"
        }
      },
      { $unwind: "$departementInfo" },
      { $project: { nom: "$departementInfo.name", count: 1 } }
    ]);
    console.log(`[getStats] Statistiques par département :`, parDepartement);

    // Statistiques par type de contrat
    const parTypeContrat = await Staff.aggregate([
      { $group: { _id: "$typeContrat", count: { $sum: 1 } } },
      { $project: { type: "$_id", count: 1, _id: 0 } }
    ]);
    console.log(`[getStats] Statistiques par type de contrat :`, parTypeContrat);

    // Réponse JSON
    res.json({
      totalStaff,
      nouveauxEmployes,
      evaluationsCeMois, // <-- nouveau champ
      contratsExpirants,
      parDepartement,
      parTypeContrat
    });

    console.log("[getStats] Réponse envoyée avec succès !");
  } catch (err) {
    console.error("[getStats] Erreur :", err.message);
    res.status(500).json({
      message: "Erreur statistiques",
      error: err.message
    });
  }
};



// Récupérer les contrats expirants
export const getExpiredContracts = async (req, res) => {
  try {
    const expiredContracts = await Staff.find({
      dateFinContrat: { $lt: new Date() }
    }).sort({ dateFinContrat: 1 }); // Tri par date de fin de contrat

    if (expiredContracts.length === 0) {
      return res.status(404).json({ message: "Aucun contrat expirant trouvé." });
    }

    res.json(expiredContracts);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la récupération des contrats expirants", error: err.message });
  }
};


// Récupérer l'évolution du staff par mois
export const getStaffEvolution = async (req, res) => {
  console.log('[GET] staff/evolution - Démarrage du traitement');

  try {
    console.log('Agrégation MongoDB en cours...');
    const result = await Staff.aggregate([
      {
        $group: {
          _id: { $month: '$createdAt' },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    console.log('Résultat agrégation brut :', result);

    const moisMap = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

    const formatted = result.map((item) => ({
      mois: moisMap[item._id - 1],
      total: item.total,
    }));

    console.log('Données formatées pour le frontend :', formatted);

    res.json(formatted);
  } catch (err) {
    console.error('Erreur pendant l\'agrégation du personnel :', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};
