import mongoose from "mongoose";

const ActiviteSchema = new mongoose.Schema({
  titre: { type: String, required: true },
  mission: { type: String, required: true },
  tâches: { type: [String], default: [""] },
});

const FicheDePosteSchema = new mongoose.Schema(
  {
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Staff",
      required: true,
    },
    codeFiche: { type: String, required: true },
    titulairePoste: { type: String, required: true },
    intitulePoste: { type: String, required: true },
    service: { type: String },
    superieurHierarchique: { type: String },
    binome: { type: String },
    statut: { type: String },
    echelon: { type: String },
    missionPrincipale: { type: String },

    activitésPrincipales: {
      type: [ActiviteSchema],
      default: [],
    },

    relationsDirectes: {
      type: [String],
      default: [],
    },

    relationsIndirectes: {
      type: [String],
      default: [],
    },

    conditionsExercice: {
      type: [String],
      default: [],
    },

    aptitudesParticulieres: {
      type: [String],
      default: [],
    },

    limitesOperationnelles: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.FicheDePoste ||
  mongoose.model("FicheDePoste", FicheDePosteSchema);
