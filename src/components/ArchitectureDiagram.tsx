import { ClipboardList, Database, FileKey, KeyRound, Server, ShieldCheck, UserRound } from "lucide-react";

const nodes = [
  { title: "User", text: "Подає запит", icon: UserRound },
  { title: "MFA", text: "Перевіряє особу", icon: ShieldCheck },
  { title: "PAM Core", text: "Приймає рішення", icon: KeyRound },
  { title: "Password Vault", text: "Зберігає привілейовані дані", icon: FileKey },
  { title: "Target Resource", text: "Сервер, БД або пристрій", icon: Server },
  { title: "Audit Log", text: "Фіксує всі дії", icon: ClipboardList },
];

export function ArchitectureDiagram() {
  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          {nodes.map((node, index) => {
            const Icon = node.icon;
            return (
              <div key={node.title} className="relative">
                <div className="h-full rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-white text-blue-700 shadow-sm">
                    <Icon size={21} />
                  </div>
                  <h3 className="font-semibold text-ink">{node.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{node.text}</p>
                </div>
                {index < nodes.length - 1 && (
                  <div className="hidden xl:block absolute left-[calc(100%-2px)] top-1/2 z-10 h-px w-3 bg-blue-300" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <h3 className="text-lg font-semibold text-ink">Пояснення потоку</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>User подає запит на тимчасовий привілейований доступ.</li>
            <li>MFA перевіряє особу за демонстраційним кодом.</li>
            <li>PAM Core перевіряє роль, ресурс і тип доступу.</li>
            <li>Password Vault імітує видачу та подальшу ротацію облікових даних.</li>
            <li>Target Resource позначає сервер, базу даних або мережевий пристрій.</li>
            <li>Audit Log фіксує кожну дію для подальшої перевірки.</li>
          </ul>
        </div>
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <h3 className="text-lg font-semibold text-ink">Навчальне призначення</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Схема показує принцип PAM у локальній мережі: доступ не видається
            напряму, а проходить через перевірку особи, рольове рішення, погодження
            і аудит. Реальні паролі, токени й мережеві підключення тут не
            використовуються.
          </p>
          <Database className="mt-5 text-blue-700" size={28} />
        </div>
      </div>
    </div>
  );
}
