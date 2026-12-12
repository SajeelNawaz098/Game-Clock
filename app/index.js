import { useEffect, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useKeepAwake } from "expo-keep-awake";
import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import ClockPanel from "../Components/ClockPanel";
import ConfirmModal from "../Modals/ConfirmModal";
import GameOverModal from "../Modals/GameOverModal";
import { useChessClock } from "../hooks/useChessClock";
import { useSettings } from "../lib/settings";
import { controlKey, incLabel, shortLabel } from "../lib/timeControl";
import { clockTheme } from "../lib/clockColors";
import { colors, shadow } from "../constants/theme";

const tapSound = require("../assets/sounds/tap.wav");
const flagSound = require("../assets/sounds/flag.wav");

// The app opens straight onto the clock.
export default function Home() {
  const { ready, control } = useSettings();
  if (!ready) return <View className="flex-1 bg-bg" />;
  // A new or edited time control remounts the clock, which resets it.
  return <ClockScreen key={controlKey(control)} control={control} />;
}

const buzz = (style) => {
  if (Platform.OS === "web") return;
  Haptics.impactAsync(style).catch(() => {});
};

// Sound is a nice-to-have; never let it break the clock.
const playSound = (player) => {
  try {
    player.seekTo(0);
    player.play();
  } catch {}
};

function ClockScreen({ control }) {
  useKeepAwake();
  const router = useRouter();
  const { sound, toggleSound, colors: colorChoice } = useSettings();
  const theme = clockTheme(colorChoice);
  const tapPlayer = useAudioPlayer(tapSound);
  const flagPlayer = useAudioPlayer(flagSound);
  const clock = useChessClock(control);
  const { times, moves, active, status, flagged, stageIdx, movesToGo, delayLeft } = clock;
  const label = shortLabel(control);
  const [resetOpen, setResetOpen] = useState(false);
  const [gameOverClosed, setGameOverClosed] = useState(false);

  // Small line under each clock: increment, delay countdown, stage progress.
  const infoFor = (i) => {
    const stage = control.players[i][stageIdx[i]];
    const parts = [];
    if (active === i && status === "running" && delayLeft > 0) parts.push(`Delay ${(delayLeft / 1000).toFixed(1)}s`);
    else if (incLabel(stage)) parts.push(incLabel(stage));
    if (movesToGo[i] !== null) parts.push(`${movesToGo[i]} moves to next stage`);
    else if (control.players[i].length > 1) parts.push(`Stage ${stageIdx[i] + 1}`);
    return parts.join(" · ");
  };

  const stateFor = (i) => {
    if (status === "idle") return "idle";
    if (status === "flagged") return flagged === i ? "flagged" : "won";
    if (status === "paused") return active === i ? "paused" : "waiting";
    return active === i ? "active" : "waiting";
  };

  const onPanel = (i) => {
    const result = clock.tap(i);
    if (result === "switched" || result === "started") {
      buzz(Haptics.ImpactFeedbackStyle.Medium);
      if (sound) playSound(tapPlayer);
    } else if (result === "resumed") buzz(Haptics.ImpactFeedbackStyle.Light);
  };

  // Buzz and beep once when a flag falls.
  useEffect(() => {
    if (status !== "flagged") return;
    buzz(Haptics.ImpactFeedbackStyle.Heavy);
    if (sound) playSound(flagPlayer);
  }, [status, sound, flagPlayer]);

  const togglePause = () => {
    buzz(Haptics.ImpactFeedbackStyle.Light);
    if (status === "running") clock.pause();
    else if (status === "paused") clock.resume();
  };

  const onReset = () => {
    if (status === "idle") return;
    clock.pause();
    setResetOpen(true);
  };

  const newGame = () => {
    clock.reset();
    setResetOpen(false);
    setGameOverClosed(false);
  };

  const go = (path) => {
    clock.pause();
    router.push(path);
  };

  const running = status === "running";
  const canPause = running || status === "paused";

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top", "bottom"]}>
      <StatusBar style="dark" hidden />
      <View className="flex-1 p-2">
        <ClockPanel
          name="Black"
          timeMs={times[1]}
          moves={moves[1]}
          state={stateFor(1)}
          info={infoFor(1)}
          timeLabel={label}
          onOpenTime={() => go("/settings")}
          theme={theme}
          rotated
          onPress={() => onPanel(1)}
        />

        {/* Toolbar: every control visible and labelled */}
        <View className="my-2 flex-row items-center justify-between rounded-3xl bg-card px-2 py-2" style={shadow}>
          <ToolButton icon="refresh" label="Reset" onPress={onReset} disabled={status === "idle"} />
          <ToolButton icon="time-outline" label="Time" onPress={() => go("/settings")} />
          <Pressable
            onPress={togglePause}
            disabled={!canPause}
            accessibilityLabel={running ? "Pause" : "Resume"}
            className="h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: canPause ? colors.text : colors.line }}
          >
            <Ionicons name={running ? "pause" : "play"} size={26} color={canPause ? colors.white : colors.muted} />
          </Pressable>
          <ToolButton icon="color-palette-outline" label="Colours" onPress={() => go("/colors")} />
          <ToolButton
            icon={sound ? "volume-high-outline" : "volume-mute-outline"}
            label={sound ? "Sound on" : "Sound off"}
            onPress={toggleSound}
          />
        </View>

        <ClockPanel
          name="White"
          timeMs={times[0]}
          moves={moves[0]}
          state={stateFor(0)}
          info={infoFor(0)}
          timeLabel={label}
          onOpenTime={() => go("/settings")}
          theme={theme}
          onPress={() => onPanel(0)}
        />
      </View>

      <ConfirmModal
        visible={resetOpen}
        icon="refresh"
        title="Reset the clock?"
        message="Both clocks and move counts go back to the start."
        confirmText="Reset"
        cancelText="Keep playing"
        danger
        onConfirm={newGame}
        onCancel={() => setResetOpen(false)}
      />
      <GameOverModal
        visible={status === "flagged" && !gameOverClosed}
        winner={flagged === null ? null : 1 - flagged}
        loser={flagged}
        names={["White", "Black"]}
        moves={moves}
        times={times}
        accent={theme.run}
        onNewGame={newGame}
        onClose={() => setGameOverClosed(true)}
      />
    </SafeAreaView>
  );
}

function ToolButton({ icon, label, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      hitSlop={4}
      className="w-[62px] items-center rounded-2xl py-1.5 active:bg-bg"
      style={{ opacity: disabled ? 0.35 : 1 }}
    >
      <Ionicons name={icon} size={22} color={colors.text} />
      <Text className="mt-0.5 text-[11px] text-muted" numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}
