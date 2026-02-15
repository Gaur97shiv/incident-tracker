import { IncidentModel } from "./models.js";

export class MongoStorage {
  async getIncidents(params) {
    const query = {};

    if (params.search) {
      query.$or = [
        { title: { $regex: params.search, $options: "i" } },
        { service: { $regex: params.search, $options: "i" } },
      ];
    }
    if (params.severity && params.severity !== "ALL") query.severity = params.severity;
    if (params.status && params.status !== "ALL") query.status = params.status;

    const total = await IncidentModel.countDocuments(query);
    const items = await IncidentModel.find(query)
      .sort({ [params.sort]: params.order === "asc" ? 1 : -1 })
      .skip((params.page - 1) * params.limit)
      .limit(params.limit);

    return {
      items,
      total,
      page: params.page,
      totalPages: Math.ceil(total / params.limit),
    };
  }

  async getIncident(id) {
    return IncidentModel.findById(id);
  }

  async createIncident(incident) {
    return IncidentModel.create(incident);
  }

  async updateIncident(id, incident) {
    return IncidentModel.findByIdAndUpdate(id, incident, { new: true });
  }

  async seedIncidents() {
    const currentCount = await IncidentModel.countDocuments();
    if (currentCount > 0) return;

    console.log("Seeding database with ~200 incidents...");
    const incidents = [];
    const services = ["Auth", "Payment", "Search", "Frontend", "Database", "Email", "Analytics", "Notification"];
    const severities = ["SEV1", "SEV2", "SEV3", "SEV4"];
    const statuses = ["OPEN", "MITIGATED", "RESOLVED"];
    const summaries = [
      "Latency spike observed in region US-East.",
      "User reported 500 errors on checkout.",
      "Memory leak detected in worker nodes.",
      "API rate limit threshold exceeded.",
      "Database connection timeout intermittent.",
    ];

    for (let i = 0; i < 200; i++) {
      incidents.push({
        title: `Incident ${i + 1}: ${services[Math.floor(Math.random() * services.length)]} Issue`,
        service: services[Math.floor(Math.random() * services.length)],
        severity: severities[Math.floor(Math.random() * severities.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        owner: `Engineer ${Math.floor(Math.random() * 10)}`,
        summary: summaries[Math.floor(Math.random() * summaries.length)],
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 90 * 24 * 60 * 60 * 1000)),
      });
    }
    await IncidentModel.insertMany(incidents);
    console.log("Seeding complete.");
  }
}

export const storage = new MongoStorage();
