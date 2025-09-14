import FicheDePoste from '../models/FicheDePoste.js';

// créer une fiche de poste
export const createFicheDePoste = async (req, res) => {
  try {
    console.log("Requête de création reçue :", req.body);

    const {
      staffId,
      codeFiche,
      titulairePoste,
      intituléPoste,
      service,
      supérieurHiérarchique,
      binome,
      statut,
      echelon,
      missionPrincipale,
      activitésPrincipales,
      indicateursPerformance,
      relationsDirectes,
      relationsIndirectes,
      compétencesRequises,
      conditionsExercice,
      aptitudesParticulieres,
      limitesOperationnelles,
    } = req.body;

    // Validation minimale
    if (!staffId || !codeFiche || !titulairePoste || !intituléPoste) {
      console.warn("Champs requis manquants !");
      return res.status(400).json({ message: 'Champs requis manquants.' });
    }

    const fiche = new FicheDePoste({
      staffId,
      codeFiche,
      titulairePoste,
      intituléPoste,
      service,
      supérieurHiérarchique,
      binome,
      statut,
      echelon,
      missionPrincipale,
      activitésPrincipales,
      indicateursPerformance,
      relationsDirectes,
      relationsIndirectes,
      compétencesRequises,
      conditionsExercice,
      aptitudesParticulieres,
      limitesOperationnelles,
    });

    await fiche.save();
    console.log("Fiche créée avec succès :", fiche._id);
    res.status(201).json(fiche);
  } catch (error) {
    console.error("Erreur lors de la création de la fiche :", error);
    res.status(500).json({ message: 'Erreur serveur lors de la création de la fiche.' });
  }
};

// Récupérer une fiche de poste (par ID ou staffId)
export const getFicheDePoste = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Recherche fiche de poste avec id/staffId: ${id}`);

    const fiche = await FicheDePoste.findById(id) || await FicheDePoste.findOne({ staffId: id });

    if (!fiche) {
      console.warn(`Aucune fiche trouvée avec id/staffId: ${id}`);
      return res.status(404).json({ message: "Fiche non trouvée." });
    }

    console.log("Fiche de poste trouvée:", fiche);
    res.status(200).json(fiche);
  } catch (error) {
    console.error('Erreur récupération fiche de poste:', error);
    res.status(500).json({ message: "Erreur serveur lors de la récupération." });
  }
};


// GET /fiche-de-poste/:staffId
export const getFicheDePosteByStaff = async (req, res) => {
  try {
    const { staffId } = req.params;

    if (!staffId) {
      return res.status(400).json({ message: "Le paramètre 'staffId' est requis." });
    }

    console.log(`Recherche de la fiche de poste pour staffId : ${staffId}`);

    // Recherche de la fiche par staffId
    const fiche = await FicheDePoste.findOne({ staffId });

    if (!fiche) {
      console.warn(`Aucune fiche trouvée pour staffId : ${staffId}`);
      return res.status(404).json({ message: "Fiche non trouvée." });
    }

    console.log("Fiche de poste trouvée :", fiche);
    res.status(200).json(fiche);
  } catch (error) {
    console.error("Erreur lors de la récupération de la fiche :", error);
    res.status(500).json({ message: "Erreur serveur lors de la récupération." });
  }
};


// Génère les objectifs à partir de la fiche de poste d'un staff
export const getObjectifsFromFicheDePoste = async (req, res) => {
  const { staffId } = req.params;

  try {
    const fiche = await FicheDePoste.findOne({ staffId });

    if (!fiche) {
      return res.status(404).json({ message: "Fiche de poste non trouvée." });
    }

    const objectifs = fiche.activitésPrincipales.map((activite) => ({
      titre: activite.titre || "", 
      mission: activite.mission || "",
      sousTaches: (activite.taches || []).map((tache) => ({
        titre: tache,
        indicateurPerformance: "",
        attendu: 0,
        realise: 0,
        note: 3,
        commentaire: "",
      })),
    }));

    res.status(200).json(objectifs);
  } catch (error) {
    console.error("Erreur génération objectifs :", error);
    res.status(500).json({ message: "Erreur serveur lors de la génération des objectifs." });
  }
};



// Récupérer une fiche de poste par ID
export const getFicheDePosteParId = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Recherche fiche de poste par _id: ${id}`);

    const fiche = await FicheDePoste.findById(id);

    if (!fiche) {
      console.warn(`Aucune fiche trouvée avec _id: ${id}`);
      return res.status(404).json({ message: "Fiche non trouvée." });
    }

    console.log("Fiche de poste trouvée:", fiche);
    res.status(200).json(fiche);
  } catch (error) {
    console.error('Erreur récupération fiche de poste par ID:', error);
    res.status(500).json({ message: "Erreur serveur lors de la récupération." });
  }
};



// PUT /fiche-de-poste/:id
export const updateFicheDePoste = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Requête de mise à jour reçue pour la fiche ID: ${id}`);
    console.log("Données reçues :", req.body);

    const updatedFiche = await FicheDePoste.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedFiche) {
      console.warn(`Fiche avec ID ${id} non trouvée.`);
      return res.status(404).json({ message: 'Fiche non trouvée.' });
    }

    console.log("Fiche mise à jour avec succès :", updatedFiche._id);
    res.status(200).json(updatedFiche);
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la fiche :", error);
    res.status(500).json({ message: 'Erreur serveur lors de la mise à jour.' });
  }
};


// Suppression d'une fiche de poste
export const deleteFicheDePoste = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Suppression fiche de poste _id: ${id}`);

    const deleted = await FicheDePoste.findByIdAndDelete(id);
    if (!deleted) {
      console.warn(`Aucune fiche trouvée à supprimer pour _id: ${id}`);
      return res.status(404).json({ message: "Fiche non trouvée." });
    }

    console.log("Fiche supprimée avec succès.");
    res.status(200).json({ message: "Fiche supprimée avec succès." });
  } catch (error) {
    console.error('Erreur suppression fiche de poste:', error);
    res.status(500).json({ message: "Erreur serveur lors de la suppression." });
  }
};


