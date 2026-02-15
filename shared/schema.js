import { z } from "zod";

export const incidentSeverity = ["SEV1", "SEV2", "SEV3", "SEV4"];
export const incidentStatus = ["OPEN", "MITIGATED", "RESOLVED"];

export const incidentSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required"),
  service: z.string().min(1, "Service is required"),
  severity: z.enum(incidentSeverity),
  status: z.enum(incidentStatus),
  owner: z.string().optional(),
  summary: z.string().optional(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
});

export const insertIncidentSchema = incidentSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateIncidentSchema = insertIncidentSchema.partial();

export const severityOptions = incidentSeverity.map((s) => ({ label: s, value: s }));
export const statusOptions = incidentStatus.map((s) => ({ label: s, value: s }));
