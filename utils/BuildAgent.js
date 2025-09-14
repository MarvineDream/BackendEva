// utils/agentBuilder.js

/**
 * Construit un objet agent "sécurisé" à partir du Staff en base
 * et des champs facultatifs envoyés par le frontend.
 *
 * @param {Object} staff - Document Staff trouvé en base
 * @param {Object} agentFromBody - Données envoyées depuis req.body.agent
 * @returns {Object} agentSafe - Données prêtes à être stockées dans Evaluation
 */
export function buildAgentSafe(staff, agentFromBody = {}) {
  return {
    // Champs obligatoires (toujours issus de Staff → pas modifiables côté front)
    nom: staff.nom,
    prenom: staff.prenom,
    email: staff.email,
    emploi: staff.poste,
    direction:
      typeof staff.departement === "string"
        ? staff.departement
        : staff.departement?.nom || "",
    typeContrat: staff.typeContrat,
    dateEmbauche: staff.dateEmbauche || null,
    dateDebutCDD: staff.dateDebutCDD || null,
    dateFinCDD: staff.dateFinCDD || null,
    dureeCDD: staff.dureeCDD || "",

    // Champs facultatifs (surcharge si fournis dans req.body.agent)
    matricule: agentFromBody?.matricule || staff.matricule || "",
    telephone: agentFromBody?.telephone || staff.telephone || "",
  };
}
