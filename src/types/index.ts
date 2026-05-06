export type Role =
  | "System Administrator"
  | "Security Auditor"
  | "Network Engineer"
  | "Regular User";

export type AccessLevel = "High" | "Medium" | "Low";
export type UserStatus = "Active" | "Inactive";
export type RequestStatus = "Pending" | "Approved" | "Rejected" | "Expired";
export type SessionStatus = "Active" | "Completed";
export type AuditResult = "Success" | "Denied" | "Pending" | "Info";

export interface User {
  id: string;
  name: string;
  login: string;
  role: Role;
  accessLevel: AccessLevel;
  status: UserStatus;
}

export interface AccessRequest {
  id: string;
  userId: string;
  resource: string;
  accessType: string;
  reason: string;
  durationMinutes: number;
  status: RequestStatus;
  createdAt: string;
  decidedAt?: string;
}

export interface Session {
  id: string;
  requestId: string;
  userId: string;
  resource: string;
  accessType: string;
  startedAt: string;
  durationMinutes: number;
  status: SessionStatus;
  completedAt?: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  userId?: string;
  userName: string;
  action: string;
  resource: string;
  result: AuditResult;
}
