const mongoose = require("mongoose");

const gpaoMachineSchema = new mongoose.Schema({
  idMachine: { type: String, required: true, unique: true, trim: true },
  nom: { type: String, required: true, trim: true },
  statut: {
    type: String,
    enum: ["En service", "En panne", "En maintenance", "Arrêt"],
    default: "En service",
  },
  centreCharge: { type: String, required: true, trim: true },
  trs: { type: Number, default: 80, min: 0, max: 100 },
  heuresTravaillees: { type: Number, default: 0, min: 0 },
  coutHoraire: { type: Number, default: 0, min: 0 },
  payeTotal: { type: Number, default: 0, min: 0 },
  operateurId: { type: String, trim: true },
  piecesProduites: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

module.exports = mongoose.models.GpaoMachine || mongoose.model("GpaoMachine", gpaoMachineSchema, "gpao_machines");
