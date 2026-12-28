export interface RoleRecord {
  _id: string;
  name: string;
  rights: string[];
  system: boolean;
  members: number;
}
export const permissionLabels: Record<string, string> = {
  review: "Approvals",
  policy: "Policies",
  department: "Department reports",
  reports: "Reports",
  terminal: "QR terminal",
  audit: "Audit log",
};
export interface PermissionRecord {
  _id: string;
  name: string;
  description: string;
  system: boolean;
  actions: string[];
  roles: string[];
}
