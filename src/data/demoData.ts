import type { AccessRequest, AuditEvent, Session, User } from "../types";

export const demoUsers: User[] = [
  {
    id: "u-ivan",
    name: "Ivan Petrenko",
    login: "ipetrenko",
    role: "System Administrator",
    accessLevel: "High",
    status: "Active",
  },
  {
    id: "u-olena",
    name: "Olena Kovalenko",
    login: "okovalenko",
    role: "Security Auditor",
    accessLevel: "Medium",
    status: "Active",
  },
  {
    id: "u-maksym",
    name: "Maksym Bondar",
    login: "mbondar",
    role: "Network Engineer",
    accessLevel: "High",
    status: "Active",
  },
  {
    id: "u-andrii",
    name: "Andrii Shevchenko",
    login: "ashevchenko",
    role: "Regular User",
    accessLevel: "Low",
    status: "Active",
  },
];

export const resources = [
  "Domain Controller",
  "File Server",
  "Database Server",
  "Network Router",
  "Backup Server",
  "Audit Log",
];

export const accessTypes = [
  "RDP",
  "SSH",
  "Database Admin",
  "Network Configuration",
  "File System Admin",
  "Read-only Audit Review",
];

export const demoRequests: AccessRequest[] = [
  {
    id: "req-demo-1",
    userId: "u-olena",
    resource: "Audit Log",
    accessType: "Read-only Audit Review",
    reason: "Перевірка журналу подій за минулу зміну.",
    durationMinutes: 30,
    status: "Approved",
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    decidedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "req-demo-2",
    userId: "u-maksym",
    resource: "Network Router",
    accessType: "Network Configuration",
    reason: "Планова зміна маршруту для тестового сегмента.",
    durationMinutes: 45,
    status: "Expired",
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    decidedAt: new Date(Date.now() - 1000 * 60 * 170).toISOString(),
  },
];

export const demoSessions: Session[] = [];

export const demoAuditEvents: AuditEvent[] = [
  {
    id: "audit-demo-1",
    timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    userId: "u-maksym",
    userName: "Maksym Bondar",
    action: "Access request created",
    resource: "Network Router",
    result: "Pending",
  },
  {
    id: "audit-demo-2",
    timestamp: new Date(Date.now() - 1000 * 60 * 170).toISOString(),
    userId: "u-maksym",
    userName: "Maksym Bondar",
    action: "Access request expired",
    resource: "Network Router",
    result: "Info",
  },
  {
    id: "audit-demo-3",
    timestamp: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    userId: "u-olena",
    userName: "Olena Kovalenko",
    action: "Read-only audit access requested",
    resource: "Audit Log",
    result: "Pending",
  },
  {
    id: "audit-demo-4",
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    userId: "u-olena",
    userName: "Olena Kovalenko",
    action: "Read-only access approved",
    resource: "Audit Log",
    result: "Success",
  },
];
