import express from 'express';
import { createFicheDePoste, deleteFicheDePoste, getFicheDePoste, getFicheDePosteByStaff, getFicheDePosteParId, getObjectifsFromFicheDePoste, updateFicheDePoste } from '../Controllers/fichedeposteControllers.js';



const router = express.Router();



// Créer une fiche de poste
router.post("/creer", createFicheDePoste); 

// Récupérer une fiche de poste par ID ou staffId
router.get("/", getFicheDePoste);


// Récupérer les objectifs d'une fiche de poste par staffId
router.get("/objectifs/:staffId", getObjectifsFromFicheDePoste);

// Récupérer une fiche de poste par staffId
router.get("/:staffId", getFicheDePosteByStaff);

// Récupérer une fiche de poste par ID
router.get("/:id", getFicheDePosteParId);

// Mettre à jour une fiche de poste
router.put("/:id", updateFicheDePoste);


// Supprimer une fiche de poste
router.delete("/:id", deleteFicheDePoste);



export default router;