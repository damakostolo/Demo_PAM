import type { Session, User } from "../types";
import { StatusBadge } from "./StatusBadge";

type SessionsTableProps = {
  sessions: Session[];
  users: User[];
  onEnd: (sessionId: string) => void;
};

export function SessionsTable({ sessions, users, onEnd }: SessionsTableProps) {
  const activeSessions = sessions.filter((session) => session.status === "Active");
  const getUser = (userId: string) => users.find((user) => user.id === userId);

  if (activeSessions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-white p-8 text-center text-slate-500">
        Активних привілейованих сесій немає. Погодьте Pending-запит, щоб побачити
        створення сесії.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-900">
        Після завершення доступу система імітує ротацію пароля для відповідного
        привілейованого облікового запису.
      </div>
      <div className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
        <table className="w-full min-w-[860px] border-collapse">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">Користувач</th>
              <th className="px-4 py-3">Ресурс</th>
              <th className="px-4 py-3">Тип доступу</th>
              <th className="px-4 py-3">Початок</th>
              <th className="px-4 py-3">Тривалість</th>
              <th className="px-4 py-3">Статус</th>
              <th className="px-4 py-3">Дія</th>
            </tr>
          </thead>
          <tbody>
            {activeSessions.map((session) => (
              <tr key={session.id} className="hover:bg-slate-50">
                <td className="table-cell font-medium text-ink">{getUser(session.userId)?.name ?? "Unknown"}</td>
                <td className="table-cell">{session.resource}</td>
                <td className="table-cell">{session.accessType}</td>
                <td className="table-cell">{new Date(session.startedAt).toLocaleString("uk-UA")}</td>
                <td className="table-cell">{session.durationMinutes} хв</td>
                <td className="table-cell">
                  <StatusBadge value={session.status} />
                </td>
                <td className="table-cell">
                  <button
                    type="button"
                    onClick={() => onEnd(session.id)}
                    className="rounded-md bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-950"
                  >
                    End Session
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
