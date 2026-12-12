// Colour choices for the two clock halves. fg = text colour that reads well on bg.
// Low time / time's up always uses the orange-red from constants/theme.js,
// so no option here is red.

export const RUNNING_COLORS = [
  { id: "green", label: "Green", bg: "#2F6B4F", fg: "#FFFFFF" }, // default
  { id: "blue", label: "Blue", bg: "#2F5D8A", fg: "#FFFFFF" },
  { id: "indigo", label: "Indigo", bg: "#4B4FA3", fg: "#FFFFFF" },
  { id: "teal", label: "Teal", bg: "#1F7A7A", fg: "#FFFFFF" },
  { id: "plum", label: "Plum", bg: "#7A3E6E", fg: "#FFFFFF" },
  { id: "amber", label: "Amber", bg: "#E0A526", fg: "#1D1B18" },
  { id: "wood", label: "Wood", bg: "#7A5233", fg: "#FFFFFF" },
  { id: "charcoal", label: "Charcoal", bg: "#2B2A28", fg: "#FFFFFF" },
];

export const WAITING_COLORS = [
  { id: "white", label: "White", bg: "#FFFFFF", fg: "#1D1B18" }, // default
  { id: "cream", label: "Cream", bg: "#F7EFD9", fg: "#1D1B18" },
  { id: "mist", label: "Mist", bg: "#E4EBF2", fg: "#1D1B18" },
  { id: "mint", label: "Mint", bg: "#E1EEE6", fg: "#1D1B18" },
  { id: "blush", label: "Blush", bg: "#F5E3E0", fg: "#1D1B18" },
  { id: "stone", label: "Stone", bg: "#D9D4CB", fg: "#1D1B18" },
  { id: "slate", label: "Slate", bg: "#3A3F47", fg: "#FFFFFF" },
  { id: "night", label: "Night", bg: "#1D1B18", fg: "#FFFFFF" },
];

export const DEFAULT_COLORS = { running: "green", waiting: "white" };

export function clockTheme(choice = DEFAULT_COLORS) {
  return {
    run: RUNNING_COLORS.find((c) => c.id === choice.running) ?? RUNNING_COLORS[0],
    wait: WAITING_COLORS.find((c) => c.id === choice.waiting) ?? WAITING_COLORS[0],
  };
}

export const isLightText = (fg) => fg.toUpperCase() === "#FFFFFF";
