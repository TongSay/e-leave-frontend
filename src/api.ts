import { Capacitor } from "@capacitor/core";
import axios from "axios";
import { defineStore } from "pinia";
export interface Person {
  _id: string;
  name: string;
  department: string;
  role: string;
  roles?: string[];
  division?: string;
  team?: string;
  regional?: string;
  branch?: string;
  rights: string[];
  email: string;
  position: string;
  active: boolean;
  manager?: string;
  group?: string;
  mute?: boolean;
}
export const memberships = (p: Person) => (p.roles?.length ? p.roles : [p.role]);
export interface Policy {
  _id: string;
  name: string;
  days: number;
  left: number;
  steps: string[];
  department?: string;
  group?: string;
}
export interface RequestRow {
  attached?: boolean;
  _id: string;
  status: string;
  employee: string;
  kind: string;
  note: string;
  policy: string;
  period: string;
  units: number;
  start: string;
  end: string;
  dates?: string[];
  clockIn?: string;
  clockOut?: string;
  step: number;
  steps: string[];
}
export interface Shift {
  date: string;
  start?: string;
  end?: string;
  state: string;
  corrected: boolean;
  leave?: string;
}
export interface Division {
  name: string;
  departments: string[];
}
export interface Region {
  name: string;
  branches: string[];
}
export interface Home {
  me: Person;
  platformAdmin: boolean;
  org: {
    regions: Region[];
    divisions: Division[];
    site: string;
    name: string;
    brandLogo?: string;
    active?: boolean;
    deletedAt?: string;
    terminal: string;
    days: number[];
    holidays: string[];
    start: string;
    end: string;
  };
  notifications: {
    _id: string;
    createdAt: string;
    read: boolean;
    message: string;
  }[];
  roles: string[];
  reviewers: string[];
}
type Tokens = { refresh: string; access: string };
const previewProxy = import.meta.env.DEV && !import.meta.env.VITE_API_URL;
const platform = Capacitor.getPlatform();
const nativeApiUrl =
  platform === "ios"
    ? "http://localhost:3000/api/v1"
    : platform === "android"
      ? "http://10.0.2.2:3000/api/v1"
      : "/api/v1";
const client = axios.create({
  baseURL: previewProxy
    ? "/dayleaf-service"
    : import.meta.env.VITE_API_URL || nativeApiUrl,
  timeout: 12000,
});
client.interceptors.response.use((response) => {
  const contentType = String(response.headers["content-type"] || "");
  if (!contentType.toLowerCase().includes("application/json"))
    throw new Error(
      `Unexpected API response for ${response.config.url || "request"} (${contentType || "missing content type"})`,
    );
  return response;
});
export const demo = import.meta.env.DEV && import.meta.env.VITE_DEMO === "true";
export const useSession = defineStore("session", {
  state: () => ({ tokens: null as Tokens | null }),
  actions: {
    async login(data: object, preview = false) {
      this.tokens = (await client.post<Tokens>(preview ? "auth/demo" : "auth/login", data)).data;
    },
    async logout() {
      const t = this.tokens;
      this.tokens = null;
      if (t) await client.post("auth/logout", { refresh: t.refresh });
    },
  },
});
let rotation: Promise<Tokens> | undefined;
export async function api<T = unknown>(
  url: string,
  data?: unknown,
  retry = true,
  method: "GET" | "POST" | "PATCH" | "DELETE" = data ? "POST" : "GET",
): Promise<T> {
  const s = useSession(),
    tokens = s.tokens;
  try {
    return (
      await client.request<T>({
        url,
        data,
        method,
        headers: previewProxy
          ? { "X-Dayleaf-Session": tokens?.access }
          : { Authorization: `Bearer ${tokens?.access}` },
      })
    ).data;
  } catch (e) {
    if (retry && tokens && axios.isAxiosError(e) && e.response?.status === 401) {
      if (tokens === s.tokens) {
        rotation ??= client
          .post<Tokens>("auth/refresh", { refresh: tokens.refresh })
          .then((r) => r.data)
          .finally(() => (rotation = undefined));
        try {
          const updated = await rotation;
          if (tokens === s.tokens) s.tokens = updated;
        } catch {
          if (tokens === s.tokens) s.tokens = null;
          throw e;
        }
      }
      if (s.tokens) return api<T>(url, data, false, method);
    }
    throw e;
  }
}
export async function load() {
  const home = await api<Home>("dashboard");
  home.org.regions ??= [];
  home.org.divisions ??= [];
  const can = (k: string) => home.me.rights.includes(k);
  const [balances, requests, history, inbox, people, policies] = await Promise.all([
    api<Policy[]>("requests/balances"),
    api<RequestRow[]>("requests"),
    api<Shift[]>("attendance"),
    can("review") ? api<RequestRow[]>("requests/inbox") : [],
    can("review") || can("admin") ? api<Person[]>("employees") : [],
    can("policy") ? api<Policy[]>("policies") : [],
  ]);
  return { ...home, balances, requests, history, inbox, people, policies };
}
