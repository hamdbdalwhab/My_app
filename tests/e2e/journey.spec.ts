import { readFile } from "node:fs/promises";

import { expect, test, type Page } from "@playwright/test";

async function waitForHydration(page: Page, selector: string) {
  await page.waitForFunction(
    (targetSelector) => {
      const element = document.querySelector(targetSelector);
      if (!element) {
        return false;
      }

      return Object.keys(element).some((key) =>
        key.startsWith("__reactProps$"),
      );
    },
    selector,
    { timeout: 20_000 },
  );
}

test("landing page presents the Arabic vision", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "حياة واحدة",
  );
  await expect(
    page.getByRole("link", { name: "ابدأ رحلتك" }).first(),
  ).toBeVisible();
  await expect(page.getByText("لأن حياتك ليست قائمة مهام.")).toBeVisible();
});

test("a new user can build a goal, complete a task, and keep a memory", async ({
  page,
}) => {
  const unique = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const email = `e2e.${unique}@example.com`;
  const password = "كلمةمرورقوية123";

  await page.goto("/signup");
  await page.locator("#name").fill("أحمد الاختبار");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.locator("#confirmPassword").fill(password);
  await page.getByRole("button", { name: "أنشئ مساحتي" }).click();

  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 30_000 });
  await expect(
    page.getByRole("heading", { name: /لنُؤسّس مساحتك/ }),
  ).toBeVisible();
  await waitForHydration(page, "#onboarding-next");

  await page.getByRole("button", { name: "التالي" }).click();
  await expect(
    page.getByRole("heading", { name: "ما الأدوار التي تعيشها الآن؟" }),
  ).toBeVisible();

  await page.locator('label:has(input[name="roles"][value="student"])').click();
  await expect(
    page.locator('input[name="roles"][value="student"]'),
  ).toBeChecked();

  await page.getByRole("button", { name: "التالي" }).click();
  await expect(
    page.getByRole("heading", {
      name: "ما مجالات حياتك التي تريد تنظيمها؟",
    }),
  ).toBeVisible();

  await expect(
    page.locator('input[name="domains"][value="study"]'),
  ).toBeChecked();
  await page.locator("#firstGoalTitle").fill("إنهاء اختبار النظام");
  await page.locator("#firstGoalDomainKey").selectOption("study");
  await waitForHydration(page, "#onboarding-submit");
  await page.getByRole("button", { name: "ابدأ رحلتي" }).click();

  await expect(page).toHaveURL(/\/app$/, { timeout: 30_000 });
  await expect(
    page.getByRole("heading", { name: /السلام عليكم/ }),
  ).toBeVisible();

  await page.getByRole("link", { name: "كل الأهداف" }).click();
  await expect(page).toHaveURL(/\/app\/goals$/);
  await page.getByRole("link", { name: /إنهاء اختبار النظام/ }).click();
  await expect(page).toHaveURL(/\/app\/goals\/[^/]+$/);

  await page.locator("#task-title").fill("مراجعة الفصل الأول");
  await page.getByRole("button", { name: "أضف المهمة" }).click();
  await expect(page.getByText("مراجعة الفصل الأول")).toBeVisible();

  await page.getByRole("button", { name: "إنجاز المهمة" }).click();
  await expect(page.getByText("مكتملة", { exact: true })).toBeVisible();

  await page.goto("/app/memory");
  await expect(page.getByText("أنجزت مهمة: مراجعة الفصل الأول")).toBeVisible();
  await expect(page.getByText("بدأت رحلتي في حياة")).toBeVisible();
  await expect(page.getByText("هدف جديد: إنهاء اختبار النظام")).toBeVisible();

  await page.goto("/app/sections");
  await expect(
    page.getByRole("heading", { name: "أقسام حياتك، كلها في مكان واحد" }),
  ).toBeVisible();
  await waitForHydration(page, 'main a[href="/app/sections/faith"]');
  await page.locator('main a[href="/app/sections/faith"]').first().click();
  await expect(page).toHaveURL(/\/app\/sections\/faith$/);
  await expect(
    page.getByRole("heading", { name: "الحياة الإيمانية" }),
  ).toBeVisible();
  await expect(page.getByText("الصلوات الخمس", { exact: true })).toBeVisible();
  await expect(page.getByText("السنن الرواتب", { exact: true })).toBeVisible();

  const spaceTitle = "مساحة اختبار القسم";
  const editedSpaceTitle = "مساحة اختبار القسم المعدلة";

  await waitForHydration(page, "#section-add-space");
  await page.locator("#section-add-space").click();
  await page.locator("#section-space-title").fill(spaceTitle);
  await page
    .locator("#section-space-description")
    .fill("مساحة أنشأها اختبار E2E ثم تُعدّل وتُنجز وتُحذف.");
  await page.locator("#section-space-submit").click();
  await expect(page.getByText(spaceTitle, { exact: true })).toBeVisible();

  await page.getByRole("button", { name: `تعديل ${spaceTitle}` }).click();
  await page.locator("#section-space-title").fill(editedSpaceTitle);
  await page.locator("#section-space-submit").click();
  await expect(page.getByText(editedSpaceTitle, { exact: true })).toBeVisible();

  const editedCard = page
    .locator("article", { hasText: editedSpaceTitle })
    .first();
  await editedCard
    .getByRole("button", { name: `أنجز ${editedSpaceTitle}` })
    .click();
  await expect(editedCard.getByText("تم", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: `تعديل ${editedSpaceTitle}` }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#section-space-delete").click();
  await expect(page.getByText(editedSpaceTitle, { exact: true })).toHaveCount(
    0,
  );

  await page.goto("/app/settings");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "تصدير بياناتي" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain("hayat-export");

  const exportedPath = await download.path();
  expect(exportedPath).toBeTruthy();
  const exported = JSON.parse(await readFile(exportedPath!, "utf8")) as {
    version: number;
    sectionSpaces: Array<{ sectionKey: string; title: string }>;
  };
  expect(exported.version).toBe(2);
  expect(
    exported.sectionSpaces.some(
      (space) =>
        space.sectionKey === "faith" && space.title === "الصلوات الخمس",
    ),
  ).toBe(true);

  await waitForHydration(page, "#settings-logout");
  await page.locator("#settings-logout").click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "تسجيل الدخول" }).click();
  await expect(page).toHaveURL(/\/app$/, { timeout: 30_000 });
  await expect(
    page.getByRole("heading", { name: /السلام عليكم/ }),
  ).toBeVisible();
});

test("invalid credentials show a safe Arabic error", async ({ page }) => {
  await page.goto("/login");
  await page.locator("#email").fill("unknown@example.com");
  await page.locator("#password").fill("wrong-password-123");
  await page.getByRole("button", { name: "تسجيل الدخول" }).click();

  await expect(
    page.getByText("البريد الإلكتروني أو كلمة المرور غير صحيحة."),
  ).toBeVisible();
});
