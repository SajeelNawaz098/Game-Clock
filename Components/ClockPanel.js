import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, digits, shadow } from "../constants/theme";
import { formatClock } from "../lib/format";
import { clockTheme, isLightText } from "../lib/clockColors";

const LOW_MS = 20000;

// One half of the screen = one big button.
// state: "idle" | "active" | "waiting" | "paused" | "flagged" | "won"
export default function ClockPanel({ name, timeMs, moves, state, info, timeLabel, onOpenTime, rotated, onPress, theme = clockTheme() }) {
  const isActive = state === "active";
  const low = timeMs <= LOW_MS && (isActive || state === "paused");

  // The running side gets more of the screen and bigger digits.
  const flex = isActive ? 1.4 : 1;
  const fontSize = isActive ? 112 : 88;

  // Colours come from the user's choice (lib/clockColors.js):
  // running = theme.run, stopped = theme.wait, low time / time's up = orange-red.
  const light = (c) => isLightText(c);
  const waitDark = light(theme.wait.fg);
  let bg = theme.wait.bg;
  let fg = theme.wait.fg;
  let strong = theme.wait.fg; // moves counter, labels
  let sub = waitDark ? "rgba(255,255,255,0.7)" : colors.muted;
  if ((isActive && low) || state === "flagged") {
    bg = colors.danger;
    fg = strong = colors.white;
    sub = "rgba(255,255,255,0.8)";
  } else if (isActive) {
    bg = theme.run.bg;
    fg = strong = theme.run.fg;
    sub = light(theme.run.fg) ? "rgba(255,255,255,0.75)" : "rgba(29,27,24,0.65)";
  } else if (state === "waiting") {
    fg = waitDark ? "rgba(255,255,255,0.45)" : "rgba(29,27,24,0.4)";
  } else if (state === "paused" && low) {
    fg = colors.danger;
  }
  const chipBg = light(strong) ? "rgba(255,255,255,0.16)" : "rgba(29,27,24,0.06)";
  const withShadow = bg === theme.wait.bg && !waitDark;

  const caption = {
    idle: "Tap to start",
    active: "Your turn",
    waiting: "",
    paused: "Paused · tap to continue",
    flagged: "Time's up",
    won: "Winner",
  }[state];

  // Changing the time is only offered while the clock isn't running.
  const canEditTime = state === "idle" || state === "paused" || state === "flagged" || state === "won";

  return (
    <View style={{ flex, transform: rotated ? [{ rotate: "180deg" }] : [] }}>
      {/* The whole half is the tap target. It uses the raw touch responder
          rather than Pressable: it fires the instant a finger lands (like a
          real clock button) and is not reset by the clock re-rendering 20x a
          second. The time button inside claims its own touches first. */}
      <View
        onStartShouldSetResponder={() => true}
        onResponderGrant={onPress}
        accessible
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${formatClock(timeMs)} left, ${moves} moves. ${caption}`}
        onAccessibilityTap={onPress}
        style={[{ flex: 1, backgroundColor: bg, borderRadius: 28 }, withShadow ? shadow : null]}
      >
        {/* Top: player and move counter */}
        <View className="flex-row items-center justify-between px-6 pt-5">
          <Text style={{ color: strong, fontSize: 16, fontWeight: "700" }}>{name}</Text>
          <View className="flex-row items-baseline rounded-full px-3 py-1" style={{ backgroundColor: chipBg }}>
            <Text style={{ color: sub, fontSize: 13 }}>Moves </Text>
            <Text style={{ color: strong, fontSize: 16, fontWeight: "700", fontVariant: ["tabular-nums"] }}>{moves}</Text>
          </View>
        </View>

        {/* Middle: the time */}
        <View className="flex-1 items-center justify-center px-4">
          <Text numberOfLines={1} adjustsFontSizeToFit style={[digits, { color: fg, fontSize, letterSpacing: -3 }]}>
            {formatClock(timeMs)}
          </Text>
          {info ? (
            <Text style={{ color: sub, fontSize: 14, marginTop: 2, fontVariant: ["tabular-nums"] }}>{info}</Text>
          ) : null}
        </View>

        {/* Bottom: status + time control */}
        <View className="min-h-[56px] flex-row items-center justify-between px-5 pb-5">
          <View>
            {caption ? (
              <View className="rounded-full px-3.5 py-1.5" style={{ backgroundColor: chipBg }}>
                <Text style={{ color: strong, fontSize: 14, fontWeight: "600" }}>{caption}</Text>
              </View>
            ) : null}
          </View>
          {canEditTime ? (
            <Pressable
              onPress={onOpenTime}
              accessibilityLabel={`Time control ${timeLabel}. Change time`}
              hitSlop={8}
              className="flex-row items-center rounded-full px-3.5 py-2"
              style={{ backgroundColor: chipBg }}
            >
              <Ionicons name="options-outline" size={17} color={strong} />
              <Text className="ml-1.5" style={{ color: strong, fontSize: 14, fontWeight: "600", maxWidth: 120 }} numberOfLines={1}>
                {timeLabel}
              </Text>
            </Pressable>
          ) : (
            <Text style={{ color: sub, fontSize: 13 }} numberOfLines={1}>
              {timeLabel}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}
