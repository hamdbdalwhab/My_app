"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";

import { DOMAINS, DOMAIN_GROUPS } from "@/lib/catalog/domains";
import { ROLES, getRoleDefinition } from "@/lib/catalog/roles";
import { cn } from "@/lib/utils/cn";

import { FieldError } from "@/components/ui/field";
import { RoleIcon } from "./role-icon";

type VisibleSection = "roles" | "domains" | "both" | "none";

export function RoleDomainFields({
  initialRoleKeys = [],
  initialDomainKeys = [],
  visible = "both",
  roleErrors,
  domainErrors,
  onChange,
}: {
  initialRoleKeys?: string[];
  initialDomainKeys?: string[];
  visible?: VisibleSection;
  roleErrors?: string[];
  domainErrors?: string[];
  onChange?: (selection: { roleKeys: string[]; domainKeys: string[] }) => void;
}) {
  const [roleKeys, setRoleKeys] = useState<Set<string>>(
    () => new Set(initialRoleKeys),
  );
  const [domainKeys, setDomainKeys] = useState<Set<string>>(
    () => new Set(initialDomainKeys),
  );

  function commitSelection(
    nextRoleKeys: Set<string>,
    nextDomainKeys: Set<string>,
  ) {
    setRoleKeys(nextRoleKeys);
    setDomainKeys(nextDomainKeys);
    onChange?.({
      roleKeys: [...nextRoleKeys],
      domainKeys: [...nextDomainKeys],
    });
  }

  function toggleRole(key: string) {
    const isAdding = !roleKeys.has(key);
    const nextRoles = new Set(roleKeys);
    const nextDomains = new Set(domainKeys);

    if (isAdding) {
      nextRoles.add(key);
      const role = getRoleDefinition(key);
      if (role) {
        for (const domainKey of role.domainKeys) {
          nextDomains.add(domainKey);
        }
      }
    } else {
      nextRoles.delete(key);
    }

    commitSelection(nextRoles, nextDomains);
  }

  function toggleDomain(key: string) {
    const nextDomains = new Set(domainKeys);

    if (nextDomains.has(key)) {
      nextDomains.delete(key);
    } else {
      nextDomains.add(key);
    }

    commitSelection(new Set(roleKeys), nextDomains);
  }

  function selectAllDomains() {
    commitSelection(
      new Set(roleKeys),
      new Set(DOMAINS.map((domain) => domain.key)),
    );
  }

  function clearDomains() {
    commitSelection(new Set(roleKeys), new Set());
  }

  return (
    <div className="space-y-10">
      <section
        className={cn(
          (visible === "domains" || visible === "none") && "hidden",
        )}
        aria-labelledby="roles-heading"
      >
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="roles-heading"
              className="text-lg font-semibold tracking-tight"
            >
              ما الأدوار التي تعيشها الآن؟
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              اختر ما يناسبك. الأدوار تساعدنا على اقتراح المجالات، ويمكنك
              تغييرها لاحقًا.
            </p>
          </div>
          <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-muted">
            {roleKeys.size} من {ROLES.length}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((role) => {
            const selected = roleKeys.has(role.key);

            return (
              <label
                key={role.key}
                className={cn(
                  "group relative cursor-pointer rounded-2xl border p-4 transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30",
                  selected
                    ? "border-primary/45 bg-primary-soft/70 shadow-[0_8px_24px_-20px_rgb(15_81_50/0.55)]"
                    : "border-border bg-surface hover:border-border-strong hover:bg-surface-2/40",
                )}
              >
                <input
                  type="checkbox"
                  name="roles"
                  value={role.key}
                  checked={selected}
                  onChange={() => toggleRole(role.key)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    "mb-3 grid h-9 w-9 place-items-center rounded-xl",
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-2 text-primary",
                  )}
                >
                  <RoleIcon name={role.icon} className="h-4 w-4" />
                </span>
                <span className="block pe-8 text-sm font-semibold">
                  {role.name}
                </span>
                <span className="mt-1.5 block text-xs leading-5 text-muted">
                  {role.description}
                </span>
                <span
                  className={cn(
                    "absolute left-4 top-4 grid h-5 w-5 place-items-center rounded-full border transition-colors",
                    selected
                      ? "border-primary bg-primary text-white"
                      : "border-border-strong bg-white/70 text-transparent",
                  )}
                  aria-hidden="true"
                >
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              </label>
            );
          })}
        </div>
        <FieldError messages={roleErrors} />
      </section>

      <section
        className={cn((visible === "roles" || visible === "none") && "hidden")}
        aria-labelledby="domains-heading"
      >
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="domains-heading"
              className="text-lg font-semibold tracking-tight"
            >
              ما مجالات حياتك التي تريد تنظيمها؟
            </h2>
            <p className="mt-1 flex items-start gap-1.5 text-sm leading-6 text-muted">
              <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
              نضيف المجالات المقترحة تلقائيًا عند اختيار دور، ويمكنك تعديل
              الاختيار بحرية.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={selectAllDomains}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft"
            >
              تحديد الكل
            </button>
            <button
              type="button"
              onClick={clearDomains}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:bg-surface-2"
            >
              مسح
            </button>
            <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-muted">
              {domainKeys.size} من {DOMAINS.length}
            </span>
          </div>
        </div>

        <div className="space-y-6">
          {DOMAIN_GROUPS.map((group) => {
            const domains = DOMAINS.filter(
              (domain) => domain.group === group.key,
            );

            return (
              <div key={group.key}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                  {group.name}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {domains.map((domain) => {
                    const selected = domainKeys.has(domain.key);

                    return (
                      <label
                        key={domain.key}
                        title={domain.description}
                        className={cn(
                          "cursor-pointer rounded-full border px-3.5 py-2 text-xs font-medium transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/30",
                          selected
                            ? "border-primary bg-primary text-primary-foreground shadow-sm"
                            : "border-border bg-surface text-foreground hover:border-border-strong hover:bg-surface-2",
                        )}
                      >
                        <input
                          type="checkbox"
                          name="domains"
                          value={domain.key}
                          checked={selected}
                          onChange={() => toggleDomain(domain.key)}
                          className="sr-only"
                        />
                        <span className="flex items-center gap-1.5">
                          {selected ? (
                            <Check
                              className="h-3 w-3"
                              strokeWidth={3}
                              aria-hidden="true"
                            />
                          ) : null}
                          {domain.name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <FieldError messages={domainErrors} />
      </section>
    </div>
  );
}
