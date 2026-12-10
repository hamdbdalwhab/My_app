/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#070B14",
        surface: "#111827",
        "surface-raised": "#0B1020",
        ink: "#F8FAFC",
        muted: "#94A3B8",
        faint: "#64748B",
        glass: "rgba(17, 24, 39, 0.70)",
      },
      fontFamily: {
        heading: ["Tajawal_700Bold"],
        headingMedium: ["Tajawal_500Medium"],
        body: ["IBMPlexSansArabic_400Regular"],
        bodyMedium: ["IBMPlexSansArabic_500Medium"],
        bodySemiBold: ["IBMPlexSansArabic_600SemiBold"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
    },
  },
  plugins: [],
};
