import { Platform } from "react-native";

// Light theme: warm paper background, white cards, deep green for the
// running clock and a clear orange-red for low time. Mirrored in tailwind.config.js.
export const colors = {
  bg: "#F4F1EC", // app background
  card: "#FFFFFF", // waiting clock, list cards
  line: "#E4DED4", // borders
  text: "#1D1B18", // main text
  muted: "#8C8579", // secondary text
  accent: "#2F6B4F", // running clock
  accentSoft: "#E3EEE7", // selected card
  danger: "#D9480F", // low time / out of time
  white: "#FFFFFF",
};

export const fonts = {
  serif: Platform.select({
    ios: "Georgia",
    android: "serif",
    default: "Georgia, 'Times New Roman', serif",
  }),
};

// Tabular figures so digits never jump around while counting down.
export const digits = {
  fontVariant: ["tabular-nums"],
  fontWeight: Platform.OS === "android" ? "300" : "200",
  letterSpacing: -1,
};

// Soft shadow for cards and buttons.
export const shadow = Platform.select({
  web: { boxShadow: "0 2px 10px rgba(29,27,24,0.08)" },
  default: {
    shadowColor: "#1D1B18",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
});
