import type { User } from "../types";
import { StatusBadge } from "./StatusBadge";

type UsersTableProps = {
  users: User[];
};

export function UsersTable({ users }: UsersTableProps) {
  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-blue-950">
        <p>
          Рольова модель демонструє базове правило PAM: звичайний користувач не
          отримує адміністративний доступ, аудитор переглядає журнали та read-only
          дані, а адміністратор і мережевий інженер можуть подавати запити на
          привілейований доступ.
        </p>
      </section>

      <div className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
        <table className="w-full min-w-[760px] border-collapse">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">Ім'я</th>
              <th className="px-4 py-3">Логін</th>
              <th className="px-4 py-3">Роль</th>
              <th className="px-4 py-3">Рівень доступу</th>
              <th className="px-4 py-3">Статус</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50">
                <td className="table-cell font-medium text-ink">{user.name}</td>
                <td className="table-cell">{user.login}</td>
                <td className="table-cell">{user.role}</td>
                <td className="table-cell">
                  <StatusBadge value={user.accessLevel} />
                </td>
                <td className="table-cell">
                  <StatusBadge value={user.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
