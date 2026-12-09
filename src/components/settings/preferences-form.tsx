"use client";

import { useActionState } from "react";

import { updatePreferencesAction } from "@/lib/actions/profile";
import { initialActionState } from "@/lib/actions/state";

import { RoleDomainFields } from "@/components/preferences/role-domain-fields";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";

export function PreferencesForm({
  initialRoleKeys,
  initialDomainKeys,
}: {
  initialRoleKeys: string[];
  initialDomainKeys: string[];
}) {
  const [state, formAction] = useActionState(
    updatePreferencesAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-6">
      {state.message ? (
        <Alert tone={state.status === "error" ? "error" : "success"}>
          {state.message}
        </Alert>
      ) : null}

      <RoleDomainFields
        initialRoleKeys={initialRoleKeys}
        initialDomainKeys={initialDomainKeys}
        visible="both"
        roleErrors={state.errors?.roleKeys}
        domainErrors={state.errors?.domainKeys}
      />

      <div className="flex justify-end border-t border-border pt-5">
        <SubmitButton pendingText="جارٍ حفظ الاختيارات...">
          حفظ الأدوار والمجالات
        </SubmitButton>
      </div>
    </form>
  );
}
