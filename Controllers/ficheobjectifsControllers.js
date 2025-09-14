import FicheObjectifs from "../models/FicheObjectifs.js";


// CREATE new fiche
export const createFiche = async (req, res) => {
  try {
    const {
      staffId,
      poste,
      nom,
      direction,
      superieur,
      statut,
      echelon,
      binome,
      mission,
      codefiche,
      objectifs,
    } = req.body;

    console.log("Requête de création reçue pour staffId :", staffId);

    // 🔍 Validation des champs requis
    if (!staffId || !poste || !nom || !direction || !superieur) {
      console.warn("Données manquantes :", {
        staffId,
        poste,
        nom,
        direction,
        superieur,
      });
      return res.status(400).json({
        message: "Certains champs obligatoires sont manquants",
        required: ["staffId", "poste", "nom", "direction", "supierieur"],
      });
    }

    const existing = await FicheObjectifs.findOne({ staffId });
    if (existing) {
      console.warn(`Une fiche existe déjà pour le staffId ${staffId}`);
      return res.status(400).json({ message: "Fiche déjà existante pour ce collaborateur." });
    }

    const newFiche = await FicheObjectifs.create({
      staffId,
      poste,
      nom,
      direction,
      superieur,
      statut,
      echelon,
      binome,
      mission,
      codefiche,
      objectifs,
    });

    console.log("Fiche créée avec succès :", newFiche._id);
    return res.status(201).json(newFiche);
  } catch (error) {
    console.error("Erreur lors de la création de la fiche :", error);
    return res.status(500).json({
      message: "Erreur lors de la création de la fiche",
      error: error.message || error,
    });
  }
};

// Recupérer une fiche par staffId
export const getFicheByStaffId = async (req, res) => {
  try {
    const { staffId } = req.params; 
    console.log(" Requête reçue pour staffId:", staffId);

    const fiche = await FicheObjectifs.findOne({ staffId });
    if (!fiche) {
      console.log(" Aucune fiche trouvée pour staffId:", staffId);
      return res.status(404).json({ message: "Fiche non trouvée" });
    }

    console.log(" Fiche trouvée :", fiche);
    res.status(200).json(fiche);
  } catch (error) {
    console.error(" Erreur serveur :", error);
    res.status(500).json({ message: "Erreur serveur", error });
  }
};


// Récupérer une fiche d'objectifs par staffId
export const getFicheObjectifsByStaffId = async (req, res) => {
  try {
    console.log("Requête reçue pour récupérer la fiche avec staffId:", req.params.staffId);

    const { staffId } = req.params;
    const fiche = await FicheObjectifs.findOne({ staffId });

    if (!fiche) {
      console.log(`Aucune fiche trouvée pour staffId: ${staffId}`);
      return res.status(404).json({ message: "Fiche non trouvée" });
    }

    console.log(`Fiche trouvée pour staffId ${staffId}:`, fiche);
    res.status(200).json(fiche);
  } catch (error) {
    console.error("Erreur dans getFicheObjectifsByStaffId:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Récupérer les objectifs d'une fiche d'objectifs
export const getObjectifsFromFicheObjectifs = async (req, res) => {
  const { staffId } = req.params;

  try {
    // Cherche la fiche d'objectifs liée au staff
    const fiche = await FicheObjectifs.findOne({ staffId });

    if (!fiche) {
      return res.status(404).json({ message: "Fiche d’objectifs non trouvée." });
    }

    // On mappe vers le format attendu par ObjectifsForm
    const objectifs = fiche.objectifs.map((obj) => ({
      titre: obj.titre || "",
      mission: obj.mission || "",
      sousTaches: (obj.taches || []).map((t) => ({
        titre: t.description || "",
        indicateurPerformance: t.indicateurPerformance || "",
        attendu: t.attendu || "",
        // si déjà rempli → on garde, sinon valeurs par défaut
        realise: t.realise ?? "",
        note: t.note ?? null,
        commentaire: t.commentaire ?? "",
      })),
    }));

    res.status(200).json(objectifs);
  } catch (error) {
    console.error("Erreur génération objectifs depuis fiche d’objectifs :", error);
    res.status(500).json({
      message: "Erreur serveur lors de la génération des objectifs.",
    });
  }
};

// Récupérer les objectifs pour l'évaluation d'un collaborateur
export const getObjectifsForEvaluation = async (req, res) => {
  try {
    const { staffId } = req.params;

    // On récupère la fiche d’objectifs du collaborateur
    const fiche = await FicheObjectifs.findOne({ staffId });

    if (!fiche) {
      return res.status(404).json({ message: "Fiche d'objectifs non trouvée" });
    }

    // On prépare un format simple pour l’évaluation
    const objectifs = fiche.objectifs.map((obj) => ({
      titre: obj.titre,
      mission: obj.mission,
      sousTaches: obj.taches.map((t) => ({
        titre: t.description,
        indicateur: t.indicateur,
        attendu: t.attendu,
        realise: t.realise || "",
        note: t.note || null,
        commentaire: t.commentaire || ""
      })),
    }));

    res.status(200).json(objectifs);
  } catch (error) {
    console.error("Erreur lors de la récupération des objectifs :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};


// Mise à jour de la  fiche de fixation d'objectifs!
export const updateFiche = async (req, res) => {
  try {
    const { ficheId } = req.params; 
    const updateData = req.body;

    console.log("Requête de mise à jour reçue pour ficheId:", ficheId);
    console.log("Corps de la requête (req.body):", updateData);

    if (!ficheId) {
      console.error("Aucun ficheId fourni dans les paramètres.");
      return res.status(400).json({ message: "L'identifiant de la fiche (ficheId) est requis." });
    }

    const fiche = await FicheObjectifs.findByIdAndUpdate(
      ficheId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!fiche) {
      console.warn("Fiche non trouvée avec l'ID fourni.");
      return res.status(404).json({ message: "Fiche non trouvée." });
    }

    console.log("Fiche mise à jour avec succès:", fiche);
    res.status(200).json(fiche);
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la fiche:", error);
    res.status(500).json({ message: "Erreur mise à jour fiche", error: error.message });
  }
};



// Supprimer de la fiche d'objectifs d'un staff
export const deleteFiche = async (req, res) => {
  try {
    const { staffId } = req.query;
    const deleted = await FicheObjectifs.findOneAndDelete({ staffId });
    if (!deleted) return res.status(404).json({ message: "Fiche non trouvée" });
    res.status(200).json({ message: "Fiche supprimée" });
  } catch (error) {
    res.status(500).json({ message: "Erreur suppression", error });
  }
};

