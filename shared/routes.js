import { z } from "zod";
import { incidentSchema, insertIncidentSchema, updateIncidentSchema } from "./schema.js";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  incidents: {
    list: {
      method: "GET",
      path: "/api/incidents",
      input: z
        .object({
          page: z.coerce.number().default(1),
          limit: z.coerce.number().default(10),
          search: z.string().optional(),
          sort: z.string().default("createdAt"),
          order: z.enum(["asc", "desc"]).default("desc"),
          severity: z.string().optional(),
          status: z.string().optional(),
        })
        .optional(),
      responses: {
        200: z.object({
          items: z.array(incidentSchema),
          total: z.number(),
          page: z.number(),
          totalPages: z.number(),
        }),
      },
    },
    get: {
      method: "GET",
      path: "/api/incidents/:id",
      responses: {
        200: incidentSchema,
        404: z.object({ message: z.string() }),
      },
    },
    create: {
      method: "POST",
      path: "/api/incidents",
      input: insertIncidentSchema,
      responses: {
        201: incidentSchema,
        400: z.object({ message: z.string(), field: z.string().optional() }),
      },
    },
    update: {
      method: "PATCH",
      path: "/api/incidents/:id",
      input: updateIncidentSchema,
      responses: {
        200: incidentSchema,
        400: z.object({ message: z.string(), field: z.string().optional() }),
        404: z.object({ message: z.string() }),
      },
    },
  },
};

export function buildUrl(path, params) {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
