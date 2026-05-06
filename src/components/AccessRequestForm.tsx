import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import type { AccessRequest, User } from "../types";

type AccessRequestFormProps = {
  users: User[];
  resources: string[];
  accessTypes: string[];
  onCreate: (payload: Omit<AccessRequest, "id" | "status" | "createdAt"> & { mfaCode: string }) => {
    ok: boolean;
    message: string;
  };
};

export function AccessRequestForm({ users, resources, accessTypes, onCreate }: AccessRequestFormProps) {
  const [userId, setUserId] = useState(users[0]?.id ?? "");
  const [resource, setResource] = useState("Database Server");
  const [accessType, setAccessType] = useState("Database Admin");
  const [reason, setReason] = useState("Необхідно виконати регламентну адміністративну операцію.");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [mfaCode, setMfaCode] = useState("");
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const selectedUser = useMemo(() => users.find((user) => user.id === userId), [users, userId]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = onCreate({
      userId,
      resource,
      accessType,
      reason,
      durationMinutes,
      mfaCode,
    });

    setMessage({ kind: result.ok ? "success" : "error", text: result.message });
    if (result.ok) {
      setMfaCode("");
      setReason("");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <form onSubmit={handleSubmit} className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
            <ShieldCheck size={21} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-ink">Новий запит на доступ</h3>
            <p className="text-sm text-slate-500">MFA-код для демонстрації: 123456</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label>
            <span className="field-label">Користувач</span>
            <select className="field-control" value={userId} onChange={(event) => setUserId(event.target.value)}>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} - {user.role}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="field-label">Ресурс</span>
            <select className="field-control" value={resource} onChange={(event) => setResource(event.target.value)}>
              {resources.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="field-label">Тип доступу</span>
            <select className="field-control" value={accessType} onChange={(event) => setAccessType(event.target.value)}>
              {accessTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="field-label">Тривалість доступу</span>
            <select
              className="field-control"
              value={durationMinutes}
              onChange={(event) => setDurationMinutes(Number(event.target.value))}
            >
              <option value={15}>15 хвилин</option>
              <option value={30}>30 хвилин</option>
              <option value={60}>60 хвилин</option>
              <option value={120}>120 хвилин</option>
            </select>
          </label>

          <label className="md:col-span-2">
            <span className="field-label">Причина запиту</span>
            <textarea
              className="field-control min-h-24 resize-y"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
            />
          </label>

          <label>
            <span className="field-label">MFA-код</span>
            <input
              className="field-control"
              value={mfaCode}
              onChange={(event) => setMfaCode(event.target.value)}
              inputMode="numeric"
              placeholder="123456"
              required
            />
          </label>
        </div>

        {message && (
          <div
            className={`mt-4 rounded-md border px-3 py-2 text-sm ${
              message.kind === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {message.text}
          </div>
        )}

        <button
          type="submit"
          className="mt-5 inline-flex items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-950"
        >
          Створити запит
        </button>
      </form>

      <aside className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <h3 className="text-lg font-semibold text-ink">Як PAM приймає рішення</h3>
        <div className="mt-4 space-y-3 text-sm text-slate-600">
          <p>
            Обраний користувач: <span className="font-semibold text-ink">{selectedUser?.name}</span>
          </p>
          <p>
            Роль: <span className="font-semibold text-ink">{selectedUser?.role}</span>
          </p>
          <p>
            Система спочатку перевіряє MFA, потім роль користувача, після чого
            створює запит зі статусом Pending або записує відмову в журнал аудиту.
          </p>
          <div className="rounded-md bg-slate-50 p-3 text-slate-600">
            Security Auditor може створювати лише read-only запити до Audit Log.
            Regular User отримає демонстраційну відмову.
          </div>
        </div>
      </aside>
    </div>
  );
}
