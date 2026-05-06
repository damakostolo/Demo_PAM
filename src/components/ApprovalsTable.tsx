import type { AccessRequest, User } from "../types";
import { StatusBadge } from "./StatusBadge";

type ApprovalsTableProps = {
  requests: AccessRequest[];
  users: User[];
  onApprove: (requestId: string) => void;
  onReject: (requestId: string) => void;
};

export function ApprovalsTable({ requests, users, onApprove, onReject }: ApprovalsTableProps) {
  const getUser = (userId: string) => users.find((user) => user.id === userId);

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
      <table className="w-full min-w-[900px] border-collapse">
        <thead className="table-head">
          <tr>
            <th className="px-4 py-3">Користувач</th>
            <th className="px-4 py-3">Ресурс</th>
            <th className="px-4 py-3">Тип доступу</th>
            <th className="px-4 py-3">Причина</th>
            <th className="px-4 py-3">Статус</th>
            <th className="px-4 py-3">Дії</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => {
            const user = getUser(request.userId);
            return (
              <tr key={request.id} className="hover:bg-slate-50">
                <td className="table-cell font-medium text-ink">{user?.name ?? "Unknown"}</td>
                <td className="table-cell">{request.resource}</td>
                <td className="table-cell">{request.accessType}</td>
                <td className="table-cell max-w-xs truncate" title={request.reason}>
                  {request.reason}
                </td>
                <td className="table-cell">
                  <StatusBadge value={request.status} />
                </td>
                <td className="table-cell">
                  {request.status === "Pending" ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onApprove(request.id)}
                        className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => onReject(request.id)}
                        className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Рішення вже прийнято</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
