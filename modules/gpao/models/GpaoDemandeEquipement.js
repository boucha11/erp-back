const mongoose = require("mongoose");

const gpaoDemandeEquipementSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  demandeur: { type: String, required: true, trim: true },
  demandeurEmail: { type: String, trim: true },
  equipement: { type: String, required: true, trim: true },
  machineCible: { type: String, trim: true },
  quantite: { type: Number, default: 1, min: 1 },
  coutEstime: { type: Number, default: 0, min: 0 },
  priorite: { type: String, enum: ["Critique", "Élevée", "Moyenne"], default: "Moyenne" },
  statut: { type: String, enum: ["En attente", "En revue", "Acceptée", "Refusée"], default: "En attente" },
  dateDemande: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  justification: { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.models.GpaoDemandeEquipement || mongoose.model("GpaoDemandeEquipement", gpaoDemandeEquipementSchema, "gpao_demandes_equipement");
