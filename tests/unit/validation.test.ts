import { describe, expect, it } from "vitest";

import { loginSchema, signupSchema } from "@/lib/validation/auth";
import { goalSchema } from "@/lib/validation/goal";
import { onboardingSchema } from "@/lib/validation/onboarding";
import { profileSchema } from "@/lib/validation/profile";
import { taskSchema } from "@/lib/validation/task";

describe("auth validation", () => {
  it("normalizes email and name for signup", () => {
    const result = signupSchema.safeParse({
      name: "  أحمد  ",
      email: "  AHMED@Example.COM ",
      password: "كلمةمرورقوية123",
      confirmPassword: "كلمةمرورقوية123",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("أحمد");
      expect(result.data.email).toBe("ahmed@example.com");
    }
  });

  it("rejects short passwords and mismatched confirmation", () => {
    const short = signupSchema.safeParse({
      name: "أحمد",
      email: "ahmed@example.com",
      password: "short",
      confirmPassword: "short",
    });
    expect(short.success).toBe(false);

    const mismatch = signupSchema.safeParse({
      name: "أحمد",
      email: "ahmed@example.com",
      password: "كلمةمرورقوية123",
      confirmPassword: "كلمةمرورقوية124",
    });
    expect(mismatch.success).toBe(false);
  });

  it("rejects passwords that exceed bcrypt's 72-byte limit", () => {
    const longPassword = "ا".repeat(40);
    const result = signupSchema.safeParse({
      name: "أحمد",
      email: "ahmed@example.com",
      password: longPassword,
      confirmPassword: longPassword,
    });

    expect(result.success).toBe(false);
  });

  it("normalizes login emails", () => {
    const result = loginSchema.safeParse({
      email: "  AHMED@Example.COM ",
      password: "كلمةمرورقوية123",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("ahmed@example.com");
    }
  });
});

describe("onboarding validation", () => {
  it("accepts a valid selection with an optional first goal", () => {
    const result = onboardingSchema.safeParse({
      name: "أحمد",
      timezone: "Asia/Riyadh",
      roleKeys: ["student", "researcher"],
      domainKeys: ["study", "reading", "learning"],
      firstGoalTitle: "  إنهاء مشروع التخرج ",
      firstGoalDomainKey: "study",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.roleKeys).toEqual(["student", "researcher"]);
      expect(result.data.firstGoalTitle).toBe("إنهاء مشروع التخرج");
    }
  });

  it("rejects unknown roles, empty domains, and invalid timezones", () => {
    expect(
      onboardingSchema.safeParse({
        name: "أحمد",
        timezone: "Asia/Riyadh",
        roleKeys: ["unknown-role"],
        domainKeys: ["study"],
      }).success,
    ).toBe(false);

    expect(
      onboardingSchema.safeParse({
        name: "أحمد",
        timezone: "Asia/Riyadh",
        roleKeys: ["student"],
        domainKeys: [],
      }).success,
    ).toBe(false);

    expect(
      onboardingSchema.safeParse({
        name: "أحمد",
        timezone: "Not/AZone",
        roleKeys: ["student"],
        domainKeys: ["study"],
      }).success,
    ).toBe(false);
  });
});

describe("goal and task validation", () => {
  it("parses a valid goal and target date", () => {
    const result = goalSchema.safeParse({
      title: "إنهاء مشروع التخرج",
      description: "خطة واضحة للمرحلة الأخيرة",
      domainKey: "study",
      priority: "high",
      targetDate: "2026-12-31",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.targetDate?.toISOString()).toBe(
        "2026-12-31T12:00:00.000Z",
      );
    }
  });

  it("rejects impossible calendar dates", () => {
    const result = goalSchema.safeParse({
      title: "هدف",
      priority: "medium",
      targetDate: "2026-02-31",
    });

    expect(result.success).toBe(false);
  });

  it("treats empty optional task fields as undefined", () => {
    const result = taskSchema.safeParse({
      title: "مراجعة الفصل الأول",
      notes: "",
      goalId: "",
      domainKey: "",
      priority: "low",
      dueDate: "",
      returnTo: "/app/tasks",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.notes).toBeUndefined();
      expect(result.data.goalId).toBeUndefined();
      expect(result.data.domainKey).toBeUndefined();
      expect(result.data.dueDate).toBeUndefined();
    }
  });

  it("rejects short task titles", () => {
    const result = taskSchema.safeParse({
      title: "ا",
      priority: "medium",
    });
    expect(result.success).toBe(false);
  });
});

describe("profile validation", () => {
  it("accepts a valid timezone and rejects invalid ones", () => {
    expect(
      profileSchema.safeParse({
        name: "أحمد",
        timezone: "Africa/Cairo",
      }).success,
    ).toBe(true);

    expect(
      profileSchema.safeParse({
        name: "أحمد",
        timezone: "Cairo",
      }).success,
    ).toBe(false);
  });
});
