import { useMemo, useState } from "react";
import type { AuditEvent, User } from "../types";
import { StatusBadge } from "./StatusBadge";

type AuditLogTableProps = {
  events: AuditEvent[];
  users: User[];
};

export function AuditLogTable({ events, users }: AuditLogTableProps) {
  const [userFilter, setUserFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");

  const actionTypes = useMemo(() => Array.from(new Set(events.map((event) => event.action))), [events]);

  const filteredEvents = useMemo(
    () =>
      events.filter((event) => {
        const userMatches = userFilter === "all" || event.userId === userFilter;
        const actionMatches = actionFilter === "all" || event.action === actionFilter;
        return userMatches && actionMatches;
      }),
    [actionFilter, events, userFilter],
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-lg border border-line bg-white p-4 shadow-soft md:grid-cols-2">
        <label>
          <span className="field-label">Фільтр за користувачем</span>
          <select className="field-control" value={userFilter} onChange={(event) => setUserFilter(event.target.value)}>
            <option value="all">Усі користувачі</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="field-label">Фільтр за подією</span>
          <select className="field-control" value={actionFilter} onChange={(event) => setActionFilter(event.target.value)}>
            <option value="all">Усі події</option>
            {actionTypes.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
        <table className="w-full min-w-[900px] border-collapse">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">Дата і час</th>
              <th className="px-4 py-3">Користувач</th>
              <th className="px-4 py-3">Дія</th>
              <th className="px-4 py-3">Ресурс</th>
              <th className="px-4 py-3">Результат</th>
            </tr>
          </thead>
          <tbody>
            {filteredEvents.map((event) => (
              <tr key={event.id} className="hover:bg-slate-50">
                <td className="table-cell">{new Date(event.timestamp).toLocaleString("uk-UA")}</td>
                <td className="table-cell font-medium text-ink">{event.userName}</td>
                <td className="table-cell">{event.action}</td>
                <td className="table-cell">{event.resource}</td>
                <td className="table-cell">
                  <StatusBadge value={event.result} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
