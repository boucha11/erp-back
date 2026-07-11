const mongoose = require("mongoose");

const gpaoCentreChargeSchema = new mongoose.Schema({
  idCentre: { type: String, required: true, unique: true, trim: true },
  nom: { type: String, required: true, trim: true },
  capacite: { type: Number, default: 80, min: 0 },
}, { timestamps: true });

module.exports = mongoose.models.GpaoCentreCharge || mongoose.model("GpaoCentreCharge", gpaoCentreChargeSchema, "gpao_centres_charge");
