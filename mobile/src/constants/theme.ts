export const colors = {
  background: "#070B14",
  backgroundRaised: "#0B1020",
  surface: "#111827",
  surfaceSoft: "#0F172A",
  text: "#F8FAFC",
  muted: "#94A3B8",
  faint: "#64748B",
  border: "rgba(255, 255, 255, 0.10)",
  borderStrong: "rgba(255, 255, 255, 0.16)",
  overlay: "rgba(7, 11, 20, 0.82)",
  glass: "rgba(17, 24, 39, 0.70)",
  emerald: "#10B981",
  emeraldLight: "#6EE7B7",
  emeraldDeep: "#064E3B",
  sky: "#3B82F6",
  rose: "#F43F5E",
  purple: "#8B5CF6",
  amber: "#F59E0B",
  cyan: "#22D3EE",
  white: "#FFFFFF",
  black: "#000000",
} as const;

export const fonts = {
  heading: "Tajawal_700Bold",
  headingMedium: "Tajawal_500Medium",
  body: "IBMPlexSansArabic_400Regular",
  bodyMedium: "IBMPlexSansArabic_500Medium",
  bodySemiBold: "IBMPlexSansArabic_600SemiBold",
} as const;

export const layout = {
  screenPadding: 20,
  tabBarClearance: 138,
  cardRadius: 28,
  cardPadding: 20,
} as const;

export const motion = {
  quick: 180,
  normal: 280,
  gentle: 420,
} as const;
