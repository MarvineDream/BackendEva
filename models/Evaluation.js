// models/Evaluation.js
import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Helper setter : convertit '' -> undefined, sinon trim les strings
 */
function cleanString(v) {
  if (v === "") return undefined;
  if (typeof v === "string") return v.trim();
  return v;
}

/**
 * Sous-schema pour agent (embeddé dans Evaluation)
 */
const agentSchema = new Schema(
  {
    nom: { type: String, required: true, set: cleanString, trim: true },
    prenom: { type: String, required: true, set: cleanString, trim: true },
    email: {
      type: String,
      required: true,
      set: cleanString,
      trim: true,
      lowercase: true,
    },
    emploi: { type: String, required: true, set: cleanString, trim: true },

    // direction peut provenir d'un objet dept ou d'une chaîne
    direction: { type: String, set: cleanString, trim: true },

    // typeContrat doit respecter l'énum - on autorise undefined mais si présent il doit être valid
    typeContrat: {
      type: String,
      enum: ["CDD", "CDI", "Stagiaire"],
      required: true,
      set: cleanString,
    },

    dateEmbauche: { type: Date, required: true },
    dateDebutCDD: { type: Date },
    dateFinCDD: { type: Date },
    dureeCDD: { type: String, set: cleanString },

    matricule: { type: String, set: cleanString },
    telephone: { type: String, set: cleanString },

    // champs complémentaires remplissables via AgentInfoForm
    classification: { type: String, set: cleanString },
    echelon: { type: String, set: cleanString },
    superieur: { type: String, set: cleanString },

    // calculé automatiquement (nombre de mois)
    anciennete: { type: Number, min: 0 },

    // marqueur pour savoir si les valeurs viennent du staff DB (true) ou ont été modifiées manuellement (false)
    _fromStaff: { type: Boolean, default: true },
  },
  { _id: false }
);

/**
 * Schema minimal pour objectifs (adapter suivant ton format réel)
 */
const tacheSchema = new Schema(
  {
    description: String,
    indicateur: String,
    periode: String,
    ponderation: Number,
    attendu: Number,
    realise: Number,
    commentaire: String,
  },
  { _id: false }
);

const objectifSchema = new Schema(
  {
    titre: String,
    mission: String,
    taches: [tacheSchema],
    sousTaches: [tacheSchema],
    // autres champs
  },
  { _id: false }
);

/**
 * Compétences : structure simple (tableau d'objets par catégorie)
 */
const competenceItemSchema = new Schema(
  {
    critere: String,
    description: String,
    note: { type: String }, // "Très Bien", "Bien", ...
    noteValeur: { type: Number }, // 5..1 (optionnel — on peut calculer)
    axeAmelioration: String,
  },
  { _id: false }
);

const competencesSchema = new Schema(
  {
    savoir: [competenceItemSchema],
    savoirFaire: [competenceItemSchema],
    savoirEtre: [competenceItemSchema],
    valeursHardie: [competenceItemSchema],
    discipline: [competenceItemSchema],
  },
  { _id: false }
);

/**
 * Appreciation / décisions / signatures : schémas simplifiés
 */
const appreciationSchema = new Schema(
  {
    texte: String,
    poste: Number,
    horsPoste: Number,
    competences: Number,
    moyenneGlobale: Number,
    niveauAtteinte: String,
    commentaireManager: String,
  },
  { _id: false }
);

const signaturesSchema = new Schema(
  {
    agentSignature: { type: String },
    managerSignature: { type: String },
    dateAgent: Date,
    dateManager: Date,
  },
  { _id: false }
);

/**
 * Evaluation principal
 */
const evaluationSchema = new Schema(
  {
    staffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    managerId: { type: Schema.Types.ObjectId, ref: "User", required: true },

    dateEvaluation: { type: Date, required: true },

    agent: { type: agentSchema, required: true },

    objectifsFixes: [objectifSchema],
    objectifsHorsFixes: [objectifSchema],

    integration: Schema.Types.Mixed, // si tu as un objet spécifique, remplacer par un schema
    competences: { type: competencesSchema, default: {} },

    appreciationGlobale: { type: appreciationSchema, default: {} },

    // Note synthèse calculée (ex: de competences)
    competencesScores: Schema.Types.Mixed,

    decisionFinale: Schema.Types.Mixed,
    finalisation: Schema.Types.Mixed,

    commentairesCollaborateur: String,
    staffPropositions: Schema.Types.Mixed,

    signatures: { type: signaturesSchema, default: {} },

    isFinal: { type: Boolean, default: false },
    lastStep: { type: String },
    //token: { type: String }, // si tu veux stocker temporairement le token (optionnel)
  },
  { timestamps: true }
);

/**
 * Hook pre-save : calcul de l'ancienneté si dateEmbauche fournie
 * et protection / nettoyage
 */
evaluationSchema.pre("validate", function (next) {
  // `this` est le document Evaluation
  try {
    const agent = this.agent || {};

    // Si dateEmbauche fournie et anciennete manquante, calculer en mois
    if (agent.dateEmbauche && (agent.anciennete === undefined || agent.anciennete === null)) {
      const debut = new Date(agent.dateEmbauche);
      if (!isNaN(debut)) {
        const now = new Date();
        const mois = (now.getFullYear() - debut.getFullYear()) * 12 + (now.getMonth() - debut.getMonth());
        agent.anciennete = mois >= 0 ? mois : 0;
      }
    }

    // Si typeContrat est falsy (ex: ''), mettre à undefined pour déclencher validation propre
    if (typeof agent.typeContrat === "string" && agent.typeContrat.trim() === "") {
      agent.typeContrat = undefined;
    }

    // s'assurer que les champs obligatoires sont bien définis (fallbacks si besoin)
    // tu peux décommenter et adapter ces lignes selon ta logique métier :
    // agent.nom = agent.nom || "Inconnu";
    // agent.prenom = agent.prenom || "Inconnu";
    // agent.email = agent.email || "inconnu@example.com";
    // agent.emploi = agent.emploi || "Non défini";
    // if (!agent.typeContrat) agent.typeContrat = "CDD"; // OU laisser la validation échouer pour forcer le front

    this.agent = agent;
    next();
  } catch (err) {
    next(err);
  }
});

const Evaluation = mongoose.models.Evaluation || mongoose.model("Evaluation", evaluationSchema);
export default Evaluation;
