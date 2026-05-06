import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ClipboardCheck,
  Database,
  FileClock,
  KeyRound,
  LayoutDashboard,
  Network,
  RotateCcw,
  ScrollText,
  Server,
  Shield,
  Users,
} from "lucide-react";
import { ArchitectureDiagram } from "./components/ArchitectureDiagram";
import { AccessRequestForm } from "./components/AccessRequestForm";
import { ApprovalsTable } from "./components/ApprovalsTable";
import { AuditLogTable } from "./components/AuditLogTable";
import { SessionsTable } from "./components/SessionsTable";
import { StatCard } from "./components/StatCard";
import { UsersTable } from "./components/UsersTable";
import { accessTypes, demoAuditEvents, demoRequests, demoSessions, demoUsers, resources } from "./data/demoData";
import type { AccessRequest, AuditEvent, Session, User } from "./types";

// Навчальна демонстраційна модель PAM, а не production-ready система безпеки.
const MFA_CODE = "123456";

const tabs = [
  { id: "dashboard", label: "Головна", icon: LayoutDashboard },
  { id: "users", label: "Користувачі", icon: Users },
  { id: "request", label: "Запит на доступ", icon: KeyRound },
  { id: "approvals", label: "Погодження", icon: ClipboardCheck },
  { id: "sessions", label: "Активні сесії", icon: Activity },
  { id: "audit", label: "Журнал аудиту", icon: ScrollText },
  { id: "architecture", label: "Архітектура", icon: Network },
] as const;

type TabId = (typeof tabs)[number]["id"];

function useLocalState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("uk-UA");
}

function makeId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [users] = useLocalState<User[]>("pam-demo-users", demoUsers);
  const [requests, setRequests] = useLocalState<AccessRequest[]>("pam-demo-requests", demoRequests);
  const [sessions, setSessions] = useLocalState<Session[]>("pam-demo-sessions", demoSessions);
  const [auditEvents, setAuditEvents] = useLocalState<AuditEvent[]>("pam-demo-audit-events", demoAuditEvents);
  const [sessionNotice, setSessionNotice] = useState("");

  const usersById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);
  const activeSessions = sessions.filter((session) => session.status === "Active");
  const privilegedAccounts = users.filter(
    (user) => user.status === "Active" && ["System Administrator", "Network Engineer"].includes(user.role),
  );

  const addAuditEvent = (event: Omit<AuditEvent, "id" | "timestamp">) => {
    setAuditEvents((current) => [
      {
        id: makeId("audit"),
        timestamp: new Date().toISOString(),
        ...event,
      },
      ...current,
    ]);
  };

  const createRequest = (payload: Omit<AccessRequest, "id" | "status" | "createdAt"> & { mfaCode: string }) => {
    const user = usersById.get(payload.userId);
    const userName = user?.name ?? "Unknown user";

    if (!user) {
      return { ok: false, message: "Користувача не знайдено." };
    }

    if (payload.mfaCode !== MFA_CODE) {
      addAuditEvent({
        userId: user.id,
        userName,
        action: "MFA failed",
        resource: payload.resource,
        result: "Denied",
      });
      return { ok: false, message: "Неправильний MFA-код. Подію записано в журнал аудиту." };
    }

    if (user.role === "Regular User") {
      addAuditEvent({
        userId: user.id,
        userName,
        action: "Access request denied by role policy",
        resource: payload.resource,
        result: "Denied",
      });
      return { ok: false, message: "Regular User не може отримати привілейований доступ." };
    }

    if (user.role === "Security Auditor") {
      const isReadOnlyAudit = payload.resource === "Audit Log" && payload.accessType === "Read-only Audit Review";
      if (!isReadOnlyAudit) {
        addAuditEvent({
          userId: user.id,
          userName,
          action: "Auditor access denied outside read-only policy",
          resource: payload.resource,
          result: "Denied",
        });
        return {
          ok: false,
          message: "Security Auditor може створити лише read-only запит до Audit Log.",
        };
      }
    }

    const newRequest: AccessRequest = {
      id: makeId("req"),
      userId: payload.userId,
      resource: payload.resource,
      accessType: payload.accessType,
      reason: payload.reason,
      durationMinutes: payload.durationMinutes,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    setRequests((current) => [newRequest, ...current]);
    addAuditEvent({
      userId: user.id,
      userName,
      action: user.role === "Security Auditor" ? "Read-only audit access requested" : "Access request created",
      resource: payload.resource,
      result: "Pending",
    });

    return { ok: true, message: "Запит створено зі статусом Pending. Перейдіть у вкладку Погодження." };
  };

  const approveRequest = (requestId: string) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request || request.status !== "Pending") {
      return;
    }

    const user = usersById.get(request.userId);
    const now = new Date().toISOString();

    setRequests((current) =>
      current.map((item) =>
        item.id === requestId ? { ...item, status: "Approved", decidedAt: now } : item,
      ),
    );

    const session: Session = {
      id: makeId("session"),
      requestId,
      userId: request.userId,
      resource: request.resource,
      accessType: request.accessType,
      startedAt: now,
      durationMinutes: request.durationMinutes,
      status: "Active",
    };

    setSessions((current) => [session, ...current]);
    addAuditEvent({
      userId: request.userId,
      userName: user?.name ?? "Unknown user",
      action: "Access request approved",
      resource: request.resource,
      result: "Success",
    });
    addAuditEvent({
      userId: request.userId,
      userName: user?.name ?? "Unknown user",
      action: "Privileged session started",
      resource: request.resource,
      result: "Success",
    });
  };

  const rejectRequest = (requestId: string) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request || request.status !== "Pending") {
      return;
    }

    const user = usersById.get(request.userId);
    setRequests((current) =>
      current.map((item) =>
        item.id === requestId ? { ...item, status: "Rejected", decidedAt: new Date().toISOString() } : item,
      ),
    );
    addAuditEvent({
      userId: request.userId,
      userName: user?.name ?? "Unknown user",
      action: "Access request rejected",
      resource: request.resource,
      result: "Denied",
    });
  };

  const endSession = (sessionId: string) => {
    const session = sessions.find((item) => item.id === sessionId);
    if (!session || session.status !== "Active") {
      return;
    }

    const user = usersById.get(session.userId);
    const now = new Date().toISOString();
    setSessions((current) =>
      current.map((item) =>
        item.id === sessionId ? { ...item, status: "Completed", completedAt: now } : item,
      ),
    );
    addAuditEvent({
      userId: session.userId,
      userName: user?.name ?? "Unknown user",
      action: "Privileged session ended and password rotation simulated",
      resource: session.resource,
      result: "Success",
    });
    addAuditEvent({
      userId: session.userId,
      userName: user?.name ?? "Unknown user",
      action: "Password rotation simulated",
      resource: session.resource,
      result: "Info",
    });
    setSessionNotice("Сесію завершено. PAM імітує ротацію пароля після закриття доступу.");
  };

  const resetDemo = () => {
    localStorage.removeItem("pam-demo-requests");
    localStorage.removeItem("pam-demo-sessions");
    localStorage.removeItem("pam-demo-audit-events");
    window.location.reload();
  };

  const pageMeta: Record<TabId, { title: string; description: string }> = {
    dashboard: {
      title: "Головна панель",
      description: "Огляд демонстраційної PAM-системи для локальної мережі.",
    },
    users: {
      title: "Користувачі",
      description: "Ролі й рівні доступу, на основі яких система приймає рішення.",
    },
    request: {
      title: "Запит на доступ",
      description: "Форма імітує подання запиту, перевірку MFA та рольову політику.",
    },
    approvals: {
      title: "Погодження",
      description: "Адміністратор погоджує або відхиляє Pending-запити.",
    },
    sessions: {
      title: "Активні сесії",
      description: "Після погодження запиту створюється тимчасова привілейована сесія.",
    },
    audit: {
      title: "Журнал аудиту",
      description: "Усі ключові дії записуються в централізований журнал подій.",
    },
    architecture: {
      title: "Архітектура",
      description: "Спрощена схема компонентів PAM у локальній мережі.",
    },
  };

  return (
    <div className="min-h-screen bg-mist">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="border-b border-line bg-white lg:w-72 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3 px-5 py-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-ink text-white">
              <Shield size={23} />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase text-blue-700">PAM Demo</p>
              <h1 className="text-lg font-bold text-ink">Privileged Access</h1>
            </div>
          </div>

          <nav className="flex gap-2 overflow-x-auto px-4 pb-4 lg:block lg:space-y-1 lg:overflow-visible">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full min-w-max items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-semibold transition ${
                    isActive ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-100 hover:text-ink"
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1">
          <header className="border-b border-line bg-white px-5 py-5 md:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-ink">{pageMeta[activeTab].title}</h2>
                <p className="mt-1 text-sm text-slate-500">{pageMeta[activeTab].description}</p>
              </div>
              <button
                type="button"
                onClick={resetDemo}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw size={16} />
                Скинути демо
              </button>
            </div>
          </header>

          <section className="px-5 py-6 md:px-8">
            {activeTab === "dashboard" && (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <StatCard
                    title="Привілейовані облікові записи"
                    value={privilegedAccounts.length}
                    caption="Активні ролі з високим рівнем доступу"
                    icon={Users}
                  />
                  <StatCard
                    title="Запити на доступ"
                    value={requests.length}
                    caption="Усі створені заявки в демо"
                    icon={ClipboardCheck}
                  />
                  <StatCard
                    title="Активні сесії"
                    value={activeSessions.length}
                    caption="Тимчасові погоджені підключення"
                    icon={Activity}
                  />
                  <StatCard
                    title="Події аудиту"
                    value={auditEvents.length}
                    caption="Записи про дії користувачів"
                    icon={FileClock}
                  />
                </div>

                <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
                  <article className="rounded-lg border border-line bg-white p-6 shadow-soft">
                    <h3 className="text-xl font-semibold text-ink">Що демонструє система</h3>
                    <p className="mt-3 leading-7 text-slate-600">
                      Прототип показує керування привілейованим доступом до серверів,
                      баз даних, мережевого обладнання та файлових ресурсів у локальній
                      мережі. Користувач створює запит, проходить MFA, система перевіряє
                      роль, адміністратор приймає рішення, а аудит зберігає історію.
                    </p>
                  </article>
                  <article className="rounded-lg border border-line bg-white p-6 shadow-soft">
                    <h3 className="text-xl font-semibold text-ink">Рекомендований сценарій</h3>
                    <ol className="mt-3 space-y-2 text-sm text-slate-600">
                      <li>1. Users: перегляньте ролі користувачів.</li>
                      <li>2. Access Request: Ivan Petrenko, Database Server, Database Admin, MFA 123456.</li>
                      <li>3. Approvals: погодьте Pending-запит.</li>
                      <li>4. Active Sessions: завершіть сесію.</li>
                      <li>5. Audit Log: перевірте повну історію дій.</li>
                    </ol>
                  </article>
                </div>
              </div>
            )}

            {activeTab === "users" && <UsersTable users={users} />}

            {activeTab === "request" && (
              <AccessRequestForm users={users} resources={resources} accessTypes={accessTypes} onCreate={createRequest} />
            )}

            {activeTab === "approvals" && (
              <div className="space-y-4">
                <div className="rounded-lg border border-line bg-white p-4 text-sm text-slate-600 shadow-soft">
                  Pending-запити очікують рішення адміністратора. Погодження створює активну
                  сесію, а відхилення лишає запис про відмову в аудиті.
                </div>
                <ApprovalsTable requests={requests} users={users} onApprove={approveRequest} onReject={rejectRequest} />
              </div>
            )}

            {activeTab === "sessions" && (
              <div className="space-y-4">
                {sessionNotice && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    {sessionNotice}
                  </div>
                )}
                <SessionsTable sessions={sessions} users={users} onEnd={endSession} />
              </div>
            )}

            {activeTab === "audit" && (
              <div className="space-y-4">
                <div className="rounded-lg border border-line bg-white p-4 text-sm text-slate-600 shadow-soft">
                  Журнал аудиту автоматично поповнюється під час MFA-помилок, створення
                  запитів, погодження, відхилення, старту сесій, завершення сесій і
                  імітації ротації пароля.
                </div>
                <AuditLogTable events={auditEvents} users={users} />
              </div>
            )}

            {activeTab === "architecture" && <ArchitectureDiagram />}
          </section>
        </main>
      </div>
    </div>
  );
}
