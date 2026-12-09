"use client";

import { useActionState } from "react";

import { updateProfileAction } from "@/lib/actions/profile";
import { initialActionState } from "@/lib/actions/state";

import { Alert } from "@/components/ui/alert";
import { FieldError, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

const TIMEZONE_OPTIONS = [
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Kuwait",
  "Asia/Qatar",
  "Asia/Bahrain",
  "Asia/Muscat",
  "Asia/Amman",
  "Asia/Beirut",
  "Africa/Cairo",
  "Africa/Casablanca",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Asia/Istanbul",
  "Asia/Karachi",
  "Asia/Jakarta",
  "Australia/Sydney",
];

export function ProfileForm({
  user,
}: {
  user: { name: string; email: string; timezone: string };
}) {
  const [state, formAction] = useActionState(
    updateProfileAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.message ? (
        <Alert tone={state.status === "error" ? "error" : "success"}>
          {state.message}
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="profile-name">الاسم</Label>
          <Input
            id="profile-name"
            name="name"
            defaultValue={user.name}
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            aria-invalid={Boolean(state.errors?.name)}
          />
          <FieldError messages={state.errors?.name} />
        </div>

        <div>
          <Label htmlFor="profile-email">البريد الإلكتروني</Label>
          <Input
            id="profile-email"
            value={user.email}
            readOnly
            dir="ltr"
            className="cursor-not-allowed bg-surface-2/70 text-left text-muted"
          />
          <p className="mt-2 text-xs text-muted">
            تغيير البريد غير متاح في هذه النسخة.
          </p>
        </div>
      </div>

      <div>
        <Label htmlFor="profile-timezone">المنطقة الزمنية</Label>
        <Input
          id="profile-timezone"
          name="timezone"
          defaultValue={user.timezone}
          list="timezone-options"
          dir="ltr"
          className="text-left"
          required
          maxLength={64}
          aria-invalid={Boolean(state.errors?.timezone)}
        />
        <datalist id="timezone-options">
          {TIMEZONE_OPTIONS.map((timezone) => (
            <option key={timezone} value={timezone} />
          ))}
        </datalist>
        <FieldError messages={state.errors?.timezone} />
        <p className="mt-2 text-xs leading-5 text-muted">
          تُستخدم لعرض تواريخ اليوم والمواعيد والذكرى في توقيتك المحلي.
        </p>
      </div>

      <div className="flex justify-end">
        <SubmitButton pendingText="جارٍ حفظ البيانات...">
          حفظ التغييرات
        </SubmitButton>
      </div>
    </form>
  );
}
