import type { ApiResponse } from "@/types";

type RequestOptions = {
  method?: string;
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
};

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, params } = options;

  let url = endpoint.startsWith("/api") ? endpoint : `/api${endpoint}`;
  if (params) {
    const query = new URLSearchParams(
      Object.entries(params)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, String(v)])
    );
    if (query.toString()) url += `?${query}`;
  }

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const json: ApiResponse<T> = await res.json();

  if (!res.ok) {
    throw new Error(json.message || `Request failed: ${res.status}`);
  }

  return json.data as T;
}

export const apiClient = {
  get:    <T>(url: string, params?: RequestOptions["params"]) => request<T>(url, { params }),
  post:   <T>(url: string, body?: unknown) => request<T>(url, { method: "POST", body }),
  patch:  <T>(url: string, body?: unknown) => request<T>(url, { method: "PATCH", body }),
  put:    <T>(url: string, body?: unknown) => request<T>(url, { method: "PUT", body }),
  delete: <T>(url: string) => request<T>(url, { method: "DELETE" }),
};