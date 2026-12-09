import { describe, expect, it } from "vitest";

import {
  DOMAINS,
  DOMAIN_BY_KEY,
  DOMAIN_GROUPS,
  getDomainDefinition,
} from "@/lib/catalog/domains";
import { ROLES, ROLE_BY_KEY } from "@/lib/catalog/roles";

describe("domain catalog", () => {
  it("contains exactly the 25 life domains", () => {
    expect(DOMAINS).toHaveLength(25);
  });

  it("uses unique keys and sequential order values", () => {
    const keys = DOMAINS.map((domain) => domain.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(DOMAINS.map((domain) => domain.order)).toEqual(
      Array.from({ length: 25 }, (_, index) => index + 1),
    );
  });

  it("assigns every domain to a known group", () => {
    const groupKeys = new Set(DOMAIN_GROUPS.map((group) => group.key));
    for (const domain of DOMAINS) {
      expect(groupKeys.has(domain.group)).toBe(true);
    }
  });

  it("resolves domains by key", () => {
    expect(getDomainDefinition("faith")?.name).toBe("الحياة الإيمانية");
    expect(DOMAIN_BY_KEY.get("health")?.order).toBe(6);
    expect(getDomainDefinition("unknown")).toBeUndefined();
  });
});

describe("role catalog", () => {
  it("uses unique keys and known domains", () => {
    const roleKeys = ROLES.map((role) => role.key);
    expect(new Set(roleKeys).size).toBe(roleKeys.length);

    for (const role of ROLES) {
      expect(role.domainKeys.length).toBeGreaterThan(0);
      for (const domainKey of role.domainKeys) {
        expect(DOMAIN_BY_KEY.has(domainKey)).toBe(true);
      }
    }
  });

  it("resolves roles by key", () => {
    expect(ROLE_BY_KEY.get("student")?.name).toBe("طالب ومتعلم");
    expect(ROLE_BY_KEY.get("developer")?.domainKeys).toContain("projects");
  });
});
