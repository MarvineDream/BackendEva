import express from 'express';
import { createFiche, deleteFiche, getFicheByStaffId, getFicheObjectifsByStaffId, getObjectifsForEvaluation, updateFiche } from '../Controllers/ficheobjectifsControllers.js';


const router = express.Router();


// Créer une fiche d'objectifs
router.post("/creer", createFiche);

// Récupérer une fiche d'objectifs par staffId
router.get("/:staffId", getFicheByStaffId);

// Récupérer une fiche d'objectifs par staffId
router.get("/objectifs/:staffId", getFicheObjectifsByStaffId);

// Récupérer les objectifs d'une fiche d'objectifs d'un staff
router.get("/evaluation/objectifs/:staffId", getObjectifsForEvaluation);

// Mettre à jour une fiche d'objectifs
router.put("/:ficheId", updateFiche); 

// Supprimer une fiche d'objectifs
router.delete("/:staffId", deleteFiche);


export default router;