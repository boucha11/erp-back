const Machine = require("../models/GpaoMachine");
const CentreCharge = require("../models/GpaoCentreCharge");
const DemandeEquipement = require("../models/GpaoDemandeEquipement");

function send(reply, data, statusCode = 200) {
  return reply.code(statusCode).send({
    success: true,
    data,
    timestamp: new Date().toISOString(),
  });
}

async function gpaoRoutes(fastify) {
  fastify.get("/health", async (_, reply) => {
    return send(reply, {
      status: "ok",
      module: "Gestion Production",
    });
  });

  fastify.post("/auth/login", async (request, reply) => {
    const email = request.body?.email || "gpao@local";
    return send(reply, {
      token: `gpao-dev-${Date.now()}`,
      user: {
        id: "gpao-user",
        email,
        nom: "Production",
        prenom: "Gestion",
        role: "responsable_production",
      },
    });
  });

  fastify.get("/auth/me", async (_, reply) => {
    return send(reply, {
      user: {
        id: "gpao-user",
        email: "gpao@local",
        nom: "Production",
        prenom: "Gestion",
        role: "responsable_production",
      },
    });
  });

  fastify.get("/machines", async (_, reply) => {
    const data = await Machine.find().sort({ idMachine: 1 }).lean();
    return send(reply, data);
  });

  fastify.post("/machines", async (request, reply) => {
    const payload = {
      ...request.body,
      payeTotal: Number(request.body?.heuresTravaillees || 0) * Number(request.body?.coutHoraire || 0),
    };
    const machine = await Machine.create(payload);
    return send(reply, machine, 201);
  });

  fastify.get("/machines/:id", async (request, reply) => {
    const id = request.params.id;
    const machine = await Machine.findOne({ $or: [{ _id: id }, { idMachine: id }] }).lean();
    if (!machine) return reply.code(404).send({ success: false, message: "Machine introuvable" });
    return send(reply, { machine, historique: [], ordres: [] });
  });

  fastify.get("/centres-charge", async (_, reply) => {
    const [centres, machines] = await Promise.all([
      CentreCharge.find().sort({ idCentre: 1 }).lean(),
      Machine.find().sort({ idMachine: 1 }).lean(),
    ]);

    const knownNames = new Set(centres.map((centre) => centre.nom));
    const autoCentres = Array.from(new Set(machines.map((machine) => machine.centreCharge).filter(Boolean)))
      .filter((nom) => !knownNames.has(nom))
      .map((nom, index) => ({
        idCentre: `AUTO-${String(index + 1).padStart(3, "0")}`,
        nom,
        capacite: machines.filter((machine) => machine.centreCharge === nom).length * 48,
      }));

    const data = [...centres, ...autoCentres].map((centre) => ({
      ...centre,
      machines: machines.filter((machine) => machine.centreCharge === centre.nom),
    }));

    return send(reply, data);
  });

  fastify.post("/centres-charge", async (request, reply) => {
    const centre = await CentreCharge.create(request.body);
    return send(reply, { ...centre.toObject(), machines: [] }, 201);
  });

  fastify.post("/ordres-travail", async (request, reply) => {
    return send(reply, {
      id: `OT-GPAO-${Date.now()}`,
      ...request.body,
      statut: "Ouvert",
    }, 201);
  });

  fastify.get("/demandes-equipement", async (_, reply) => {
    const data = await DemandeEquipement.find().sort({ createdAt: -1 }).lean();
    return send(reply, data);
  });

  fastify.post("/demandes-equipement", async (request, reply) => {
    const body = request.body || {};
    const demande = await DemandeEquipement.create({
      ...body,
      id: body.id || `REQ-${Date.now()}`,
      dateDemande: body.dateDemande || new Date().toISOString().slice(0, 10),
    });
    return send(reply, demande, 201);
  });

  fastify.patch("/demandes-equipement/:id/statut", async (request, reply) => {
    const demande = await DemandeEquipement.findOneAndUpdate(
      { id: request.params.id },
      { statut: request.body?.statut },
      { new: true, runValidators: true },
    ).lean();
    if (!demande) return reply.code(404).send({ success: false, message: "Demande introuvable" });
    return send(reply, demande);
  });
}

module.exports = gpaoRoutes;
