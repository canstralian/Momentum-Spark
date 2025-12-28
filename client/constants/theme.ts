import { Platform } from "react-native";

export const AppColors = {
  primary: "#FF6B6B",
  secondary: "#4ECDC4",
  background: "#FFFEF9",
  text: "#2D3748",
  timer: "#FFA07A",
  success: "#51CF66",
  cardBackground: "#FFFFFF",
  textSecondary: "#718096",
  border: "#E2E8F0",
};

export const Colors = {
  light: {
    text: AppColors.text,
    buttonText: "#FFFFFF",
    tabIconDefault: AppColors.textSecondary,
    tabIconSelected: AppColors.primary,
    link: AppColors.primary,
    backgroundRoot: AppColors.background,
    backgroundDefault: AppColors.cardBackground,
    backgroundSecondary: "#F7FAFC",
    backgroundTertiary: "#EDF2F7",
    primary: AppColors.primary,
    secondary: AppColors.secondary,
    timer: AppColors.timer,
    success: AppColors.success,
    textSecondary: AppColors.textSecondary,
    border: AppColors.border,
  },
  dark: {
    text: "#ECEDEE",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: AppColors.primary,
    link: AppColors.primary,
    backgroundRoot: "#1A1A1A",
    backgroundDefault: "#2A2A2A",
    backgroundSecondary: "#353535",
    backgroundTertiary: "#404040",
    primary: AppColors.primary,
    secondary: AppColors.secondary,
    timer: AppColors.timer,
    success: AppColors.success,
    textSecondary: "#9BA1A6",
    border: "#404040",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 56,
  buttonHeightSecondary: 48,
  buttonHeightTertiary: 40,
};

export const BorderRadius = {
  xs: 8,
  sm: 10,
  md: 12,
  lg: 20,
  xl: 24,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  tiny: {
    fontSize: 11,
    fontWeight: "400" as const,
  },
  timer: {
    fontSize: 72,
    fontWeight: "700" as const,
  },
  chatBubble: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  button: {
    fontSize: 16,
    fontWeight: "500" as const,
  },
  helper: {
    fontSize: 13,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
};

export const Shadows = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  chatBubble: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "'Inter', 'Work Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
