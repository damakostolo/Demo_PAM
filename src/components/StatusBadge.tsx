import type { AccessLevel, AuditResult, RequestStatus, SessionStatus, UserStatus } from "../types";

type StatusBadgeProps = {
  value: RequestStatus | SessionStatus | UserStatus | AccessLevel | AuditResult;
};

const styles: Record<string, string> = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Completed: "bg-slate-100 text-slate-700 ring-slate-200",
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  Expired: "bg-slate-100 text-slate-600 ring-slate-200",
  High: "bg-red-50 text-red-700 ring-red-200",
  Medium: "bg-sky-50 text-sky-700 ring-sky-200",
  Low: "bg-slate-100 text-slate-700 ring-slate-200",
  Success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Denied: "bg-rose-50 text-rose-700 ring-rose-200",
  Info: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  Inactive: "bg-slate-100 text-slate-600 ring-slate-200",
};

export function StatusBadge({ value }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex min-w-20 items-center justify-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${styles[value] ?? styles.Info}`}
    >
      {value}
    </span>
  );
}
