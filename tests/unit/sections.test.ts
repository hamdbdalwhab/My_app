import { describe, expect, it } from "vitest";

import { DOMAINS } from "@/lib/catalog/domains";
import {
  getSectionDefinition,
  getSectionsByGroup,
  getTotalDefaultSpaces,
  SECTIONS,
  SECTION_BY_KEY,
  SECTION_GROUPS,
} from "@/lib/catalog/sections";
import {
  getCombinedPeriodRange,
  getPeriodRange,
  isKeyInPeriod,
} from "@/lib/utils/periods";

describe("section catalog", () => {
  it("covers the 25 life domains plus the two habit sections", () => {
    expect(SECTIONS).toHaveLength(27);

    const keys = SECTIONS.map((section) => section.key);
    expect(new Set(keys).size).toBe(keys.length);

    for (const domain of DOMAINS) {
      expect(SECTION_BY_KEY.has(domain.key)).toBe(true);
    }

    expect(SECTION_BY_KEY.has("habits-build")).toBe(true);
    expect(SECTION_BY_KEY.has("habits-leave")).toBe(true);
  });

  it("gives every section a group and ready spaces", () => {
    const groupKeys = new Set(SECTION_GROUPS.map((group) => group.key));

    for (const section of SECTIONS) {
      expect(groupKeys.has(section.group)).toBe(true);
      expect(section.defaults.length).toBeGreaterThanOrEqual(5);

      const titles = section.defaults.map((space) => space.title);
      expect(new Set(titles).size).toBe(titles.length);

      for (const space of section.defaults) {
        expect(space.title.trim().length).toBeGreaterThan(1);
        expect(space.description.trim().length).toBeGreaterThan(5);
        expect(["check", "counter", "avoid"]).toContain(space.kind);
        expect(["daily", "weekly", "monthly"]).toContain(space.frequency);
        expect(space.targetValue).toBeGreaterThanOrEqual(1);

        if (space.kind === "counter") {
          expect(space.unit).toBeTruthy();
          expect(space.targetValue).toBeGreaterThanOrEqual(1);
        } else {
          expect(space.targetValue).toBe(1);
        }
      }
    }
  });

  it("includes the religion defaults the user asked for", () => {
    const faith = getSectionDefinition("faith");
    expect(faith).toBeDefined();

    const titles = faith!.defaults.map((space) => space.title);
    expect(titles).toEqual(
      expect.arrayContaining([
        "الصلوات الخمس",
        "السنن الرواتب",
        "أذكار الصباح والمساء",
        "الورد القرآني",
        "الصدقة",
        "الصيام",
        "بر الوالدين",
        "أعمال البر والخير",
      ]),
    );
  });

  it("separates habits to build from habits to leave", () => {
    const build = getSectionDefinition("habits-build");
    const leave = getSectionDefinition("habits-leave");

    expect(build?.defaults.length).toBeGreaterThan(5);
    expect(leave?.defaults.length).toBeGreaterThan(5);
    expect(leave?.defaults.every((space) => space.kind === "avoid")).toBe(true);
  });

  it("groups every section exactly once", () => {
    const grouped = getSectionsByGroup();
    expect(grouped.flatMap((entry) => entry.sections)).toHaveLength(
      SECTIONS.length,
    );
    expect(getTotalDefaultSpaces()).toBeGreaterThan(150);
  });
});

describe("section period ranges", () => {
  const RIYADH = "Asia/Riyadh";
  const NOW = new Date("2026-12-09T10:00:00.000Z");

  it("computes daily, weekly, and monthly range keys", () => {
    expect(getPeriodRange("daily", NOW, RIYADH)).toMatchObject({
      startKey: "2026-12-09",
      endKey: "2026-12-09",
      label: "اليوم",
    });

    expect(getPeriodRange("weekly", NOW, RIYADH)).toMatchObject({
      startKey: "2026-12-07",
      endKey: "2026-12-13",
      label: "هذا الأسبوع",
    });

    expect(getPeriodRange("monthly", NOW, RIYADH)).toMatchObject({
      startKey: "2026-12-01",
      endKey: "2026-12-31",
      label: "هذا الشهر",
    });
  });

  it("builds one combined query range that covers all periods", () => {
    const combined = getCombinedPeriodRange(NOW, RIYADH);
    expect(combined).toEqual({
      startKey: "2026-12-01",
      endKey: "2026-12-31",
    });
  });

  it("checks whether a date key belongs to a period", () => {
    const weekly = getPeriodRange("weekly", NOW, RIYADH);
    expect(isKeyInPeriod("2026-12-07", weekly)).toBe(true);
    expect(isKeyInPeriod("2026-12-13", weekly)).toBe(true);
    expect(isKeyInPeriod("2026-12-14", weekly)).toBe(false);
  });
});
