import mongoose from "mongoose";

const TacheSchema = new mongoose.Schema({
  description: { type: String, required: true },
  indicateur: { type: String, required: false }, // ancien "indicateur"
  attendu: { type: String, required: false },
  realise: { type: String, required: false },
  commentaire: { type: String, required: false },

  // Champs d’évaluation individuelle
  note: { type: Number, min: 1, max: 5, default: null },

  // Notations périodiques (T1 → T4)
  notation: {
    T1: { type: Boolean, default: false },
    T2: { type: Boolean, default: false },
    T3: { type: Boolean, default: false },
    T4: { type: Boolean, default: false },
  },
});

const ObjectifSchema = new mongoose.Schema({
  titre: { type: String, required: true },
  moyens: { type: String, default: "" }, // équivalent de "moyens"
  taches: { type: [TacheSchema], default: [] },
});

const MissionSchema = new mongoose.Schema({
  mission: { type: String, required: true },
});

const FicheObjectifsSchema = new mongoose.Schema(
  {
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Staff",
      required: true,
      unique: true,
    },
    

    // Infos RH
    poste: { type: String },
    nom: { type: String },
    direction: { type: String },
    superieur: { type: String },
    statut: { type: String },
    echelon: { type: String },
    binome: { type: String },
    codeFiche: { type: String, unique: true },

    // Contenu de la fiche
    objectifs: { type: [ObjectifSchema], default: [] },
    mission: { type: [MissionSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.models.FicheObjectifs ||
  mongoose.model("FicheObjectifs", FicheObjectifsSchema);
