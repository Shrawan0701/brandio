// Brandio design system: "Paper & Ink" with a lime payday highlight.
// Warm paper surfaces, near-black ink, deep brand green for actions, lime reserved for money moments.
// No purple/violet. No emojis.

export interface ThemeColors {
  isDark: boolean;
  bg: string;
  bgDeep: string;
  dotColor: string;
  surface: string;
  surfaceMuted: string;
  surfaceElevated: string;
  surfaceInput: string;
  surfaceGlass: string;
  border: string;
  borderStrong: string;
  borderWarm: string;

  text: string;
  textSecondary: string;
  textMuted: string;
  inkInverse: string;

  primary: string;
  primaryText: string;

  accent: string;
  accentBright: string;
  accentSoft: string;

  highlight: string;
  highlightText: string;

  emerald: string;
  emeraldBright: string;
  emeraldSoft: string;

  amber: string;
  amberSoft: string;

  danger: string;
  dangerText: string;
  dangerSoft: string;

  teal: string;
  tealSoft: string;

  silver: string;
  silverSoft: string;

  pillBarBg: string;
  pillBarText: string;
  pillBarSub: string;
  pillBarBorder: string;
  pillBarButtonBg: string;
  tabBarBg: string;
}

export const LIGHT_COLORS: ThemeColors = {
  isDark: false,
  bg: "#F4EFE4",
  bgDeep: "#EAE3D2",
  dotColor: "rgba(23, 19, 13, 0.08)",
  surface: "#FFFDF8",
  surfaceMuted: "#F8F3E8",
  surfaceElevated: "#FFFFFF",
  surfaceInput: "#FFFFFF",
  surfaceGlass: "rgba(255, 253, 248, 0.92)",
  border: "#E3DAC6",
  borderStrong: "#CFC4AB",
  borderWarm: "rgba(15, 61, 46, 0.35)",

  text: "#17130D",
  textSecondary: "#5C5546",
  textMuted: "#968D78",
  inkInverse: "#FFFDF8",

  primary: "#17130D",
  primaryText: "#FFFDF8",

  accent: "#0F3D2E",
  accentBright: "#0F7A4F",
  accentSoft: "rgba(15, 122, 79, 0.10)",

  highlight: "#D4F24A",
  highlightText: "#17130D",

  emerald: "#1F9D55",
  emeraldBright: "#17894A",
  emeraldSoft: "rgba(31, 157, 85, 0.12)",

  amber: "#B7791F",
  amberSoft: "rgba(183, 121, 31, 0.13)",

  danger: "#D13438",
  dangerText: "#B42318",
  dangerSoft: "rgba(209, 52, 56, 0.10)",

  teal: "#0F766E",
  tealSoft: "rgba(15, 118, 110, 0.11)",

  silver: "#5C5546",
  silverSoft: "rgba(92, 85, 70, 0.10)",

  pillBarBg: "#17130D",
  pillBarText: "#FFFDF8",
  pillBarSub: "#A39B86",
  pillBarBorder: "rgba(255, 253, 248, 0.10)",
  pillBarButtonBg: "#0F3D2E",
  tabBarBg: "#17130D"
};

export const DARK_COLORS: ThemeColors = {
  isDark: true,
  bg: "#0E0D0A",
  bgDeep: "#080705",
  dotColor: "rgba(246, 241, 228, 0.07)",
  surface: "#1A1814",
  surfaceMuted: "#15130F",
  surfaceElevated: "#221F19",
  surfaceInput: "#1A1814",
  surfaceGlass: "rgba(26, 24, 20, 0.94)",
  border: "rgba(255, 248, 230, 0.09)",
  borderStrong: "rgba(255, 248, 230, 0.18)",
  borderWarm: "rgba(212, 242, 74, 0.34)",

  text: "#F6F1E4",
  textSecondary: "#B3AB98",
  textMuted: "#7A7360",
  inkInverse: "#0E0D0A",

  primary: "#F6F1E4",
  primaryText: "#0E0D0A",

  accent: "#1F6F4A",
  accentBright: "#D4F24A",
  accentSoft: "rgba(212, 242, 74, 0.12)",

  highlight: "#D4F24A",
  highlightText: "#17130D",

  emerald: "#2FBF71",
  emeraldBright: "#4ADE80",
  emeraldSoft: "rgba(74, 222, 128, 0.14)",

  amber: "#E8B64A",
  amberSoft: "rgba(232, 182, 74, 0.14)",

  danger: "#EF5350",
  dangerText: "#FF8A84",
  dangerSoft: "rgba(239, 83, 80, 0.15)",

  teal: "#2DD4BF",
  tealSoft: "rgba(45, 212, 191, 0.14)",

  silver: "#C9C1AC",
  silverSoft: "rgba(201, 193, 172, 0.10)",

  pillBarBg: "#26231C",
  pillBarText: "#F6F1E4",
  pillBarSub: "#8E8670",
  pillBarBorder: "rgba(255, 248, 230, 0.12)",
  pillBarButtonBg: "#1F6F4A",
  tabBarBg: "#26231C"
};

export const COLORS = LIGHT_COLORS;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 18,
  lg: 22,
  xl: 28,
  xxl: 36
} as const;

export const RADII = {
  xs: 6,
  sm: 10,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999
} as const;

export function getTypography(c: ThemeColors) {
  return {
    display: { fontSize: 34, fontWeight: "800" as const, letterSpacing: -1.5, lineHeight: 38, color: c.text },
    hero: { fontSize: 28, fontWeight: "800" as const, letterSpacing: -1, lineHeight: 33, color: c.text },
    h1: { fontSize: 27, fontWeight: "800" as const, letterSpacing: -0.9, color: c.text },
    h2: { fontSize: 18, fontWeight: "800" as const, letterSpacing: -0.4, color: c.text },
    h3: { fontSize: 15, fontWeight: "700" as const, letterSpacing: -0.2, color: c.text },
    body: { fontSize: 14, fontWeight: "400" as const, lineHeight: 20, color: c.text },
    bodyMuted: { fontSize: 13, fontWeight: "400" as const, lineHeight: 19, color: c.textSecondary },
    caption: { fontSize: 12, fontWeight: "500" as const, color: c.textSecondary },
    eyebrow: {
      fontSize: 11,
      fontWeight: "800" as const,
      letterSpacing: 1.3,
      textTransform: "uppercase" as const,
      color: c.accentBright
    }
  };
}

export const TYPO = getTypography(LIGHT_COLORS);
