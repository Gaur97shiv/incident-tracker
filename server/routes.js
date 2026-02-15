import { storage } from "./storage.js";
import { connectDB } from "./db.js";
import { api } from "../shared/routes.js";
import { z } from "zod";

export async function registerRoutes(httpServer, app) {
  await connectDB();
  await storage.seedIncidents();

  app.get(api.incidents.list.path, async (req, res) => {
    try {
      const input = api.incidents.list.input.parse(req.query);
      const result = await storage.getIncidents(input);
      res.json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid query params", details: err.errors });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.get(api.incidents.get.path, async (req, res) => {
    try {
      const incident = await storage.getIncident(req.params.id);
      if (!incident) {
        return res.status(404).json({ message: "Incident not found" });
      }
      res.json(incident);
    } catch (error) {
      res.status(404).json({ message: "Incident not found" });
    }
  });

  app.post(api.incidents.create.path, async (req, res) => {
    try {
      const input = api.incidents.create.input.parse(req.body);
      const incident = await storage.createIncident(input);
      res.status(201).json(incident);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.patch(api.incidents.update.path, async (req, res) => {
    try {
      const input = api.incidents.update.input.parse(req.body);
      const incident = await storage.updateIncident(req.params.id, input);
      if (!incident) {
        return res.status(404).json({ message: "Incident not found" });
      }
      res.json(incident);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  return httpServer;
}
