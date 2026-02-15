import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes.js";

export function useIncidents(filters = {}) {
  const queryKey = [api.incidents.list.path, filters];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== undefined && v !== "")
      );

      if (!params.page) params.page = 1;
      if (!params.limit) params.limit = 10;
      if (!params.sort) params.sort = "createdAt";
      if (!params.order) params.order = "desc";

      const url = buildUrl(api.incidents.list.path);
      const queryString = new URLSearchParams(params).toString();
      const finalUrl = `${url}?${queryString}`;

      const res = await fetch(finalUrl, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch incidents");

      return api.incidents.list.responses[200].parse(await res.json());
    },
    placeholderData: (previousData) => previousData,
  });
}

export function useIncident(id) {
  return useQuery({
    queryKey: [api.incidents.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.incidents.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch incident details");

      return api.incidents.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateIncident() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const validated = api.incidents.create.input.parse(data);

      const res = await fetch(api.incidents.create.path, {
        method: api.incidents.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.incidents.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create incident");
      }

      return api.incidents.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.incidents.list.path] });
    },
  });
}

export function useUpdateIncident() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }) => {
      const validated = api.incidents.update.input.parse(updates);
      const url = buildUrl(api.incidents.update.path, { id });

      const res = await fetch(url, {
        method: api.incidents.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.incidents.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        if (res.status === 404) throw new Error("Incident not found");
        throw new Error("Failed to update incident");
      }

      return api.incidents.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.incidents.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.incidents.get.path, data.id] });
    },
  });
}
