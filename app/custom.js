import { useState } from "react";
import { Pressable, ScrollView, Switch, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Segmented from "../Components/Segmented";
import ConfirmModal from "../Modals/ConfirmModal";
import { useSettings } from "../lib/settings";
import { MODES, MODE_HINT, makeStage } from "../lib/timeControl";
import { colors, digits, fonts, shadow } from "../constants/theme";

// Bigger steps for bigger numbers, so long times are quick to reach.
const minStep = (v, dir) => {
  const at = dir > 0 ? v : v - 1;
  return at < 10 ? 1 : at < 60 ? 5 : 15;
};
const secStep = (v, dir) => ((dir > 0 ? v : v - 1) < 10 ? 1 : 5);

// Read a saved control back into the simple form fields.
function fromControl(c) {
  const w = c.players[0];
  const b = c.players[1];
  return {
    name: c.name || "",
    minutes: Math.max(1, Math.round(w[0].ms / 60000)),
    seconds: Math.round(w[0].incMs / 1000),
    mode: w[0].mode === "none" ? "fischer" : w[0].mode,
    blackDifferent: !c.sameForBoth,
    blackMinutes: Math.max(1, Math.round(b[0].ms / 60000)),
    bonus: w.length > 1,
    bonusMoves: w[0].moves || 40,
    bonusMinutes: w.length > 1 ? Math.max(1, Math.round(w[1].ms / 60000)) : 30,
  };
}

const DEFAULTS = {
  name: "",
  minutes: 10,
  seconds: 5,
  mode: "fischer",
  blackDifferent: false,
  blackMinutes: 10,
  bonus: false,
  bonusMoves: 40,
  bonusMinutes: 30,
};

// Turn the form into a time control the clock understands.
function toControl(f, id) {
  const mode = f.seconds ? f.mode : "none";
  const incMs = f.seconds * 1000;
  const stagesFor = (minutes) => {
    const first = makeStage(minutes * 60000, mode, incMs, f.bonus ? f.bonusMoves : null);
    return f.bonus ? [first, makeStage(f.bonusMinutes * 60000, mode, incMs)] : [first];
  };
  return {
    id,
    name: f.name.trim(),
    sameForBoth: !f.blackDifferent,
    players: [stagesFor(f.minutes), stagesFor(f.blackDifferent ? f.blackMinutes : f.minutes)],
  };
}

// Wait for saved settings before building the form, so "Edit" always starts
// from the saved values.
export default function CustomScreen() {
  const { ready } = useSettings();
  if (!ready) return <View className="flex-1 bg-bg" />;
  return <Custom />;
}

function Custom() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { saved, saveAndUse, remove } = useSettings();
  const existing = saved.find((c) => c.id === id);
  // Read the id safely once: the React Compiler caches handlers by the values
  // they read, so `existing.id` inside a handler would crash on a new time.
  const existingId = existing?.id ?? null;

  const [f, setF] = useState(() => (existing ? fromControl(existing) : DEFAULTS));
  const [more, setMore] = useState(
    () => !!existing && (f.blackDifferent || f.bonus || f.mode !== "fischer" || !!f.name)
  );
  const set = (patch) => setF((x) => ({ ...x, ...patch }));

  const save = () => {
    saveAndUse(toControl(f, existingId ?? `custom-${Date.now()}`));
    router.dismissTo("/");
  };

  const [deleteOpen, setDeleteOpen] = useState(false);
  const del = () => {
    setDeleteOpen(false);
    remove(existingId);
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top", "bottom"]}>
      <View className="flex-row items-center justify-between px-6 pb-1 pt-4">
        <Text className="text-text" style={{ fontFamily: fonts.serif, fontSize: 30 }}>
          {existing ? "Edit time" : "Custom time"}
        </Text>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Close"
          hitSlop={10}
          className="h-10 w-10 items-center justify-center rounded-full bg-card"
          style={shadow}
        >
          <Ionicons name="close" size={20} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* The two things most people need */}
        <View className="rounded-3xl bg-card px-5 py-2" style={shadow}>
          <BigStepper
            label={f.blackDifferent ? "White's minutes" : "Minutes for each player"}
            value={f.minutes}
            unit="min"
            min={1}
            max={180}
            step={minStep}
            onChange={(minutes) => set({ minutes })}
          />
          <View className="h-px bg-line" />
          <BigStepper
            label={f.mode === "delay" ? "Delay each move" : "Seconds added each move"}
            value={f.seconds}
            unit="sec"
            min={0}
            max={60}
            step={secStep}
            onChange={(seconds) => set({ seconds })}
          />
        </View>

        {/* Everything else, hidden until asked for */}
        <Pressable
          onPress={() => setMore((m) => !m)}
          className="mt-4 flex-row items-center justify-between rounded-2xl bg-card px-5 py-4"
          style={shadow}
        >
          <Text className="text-[16px] font-semibold text-text">More options</Text>
          <Ionicons name={more ? "chevron-up" : "chevron-down"} size={20} color={colors.muted} />
        </Pressable>

        {more ? (
          <View className="mt-3 rounded-3xl bg-card px-5 py-2" style={shadow}>
            {/* Increment type */}
            {f.seconds > 0 ? (
              <View className="border-b border-line py-4">
                <Text className="mb-2 text-[15px] text-text">Type of extra time</Text>
                <Segmented options={MODES.filter((m) => m.id !== "none")} value={f.mode} onChange={(mode) => set({ mode })} />
                <Text className="mt-2 text-[12px] leading-4 text-muted">{MODE_HINT[f.mode]}</Text>
              </View>
            ) : null}

            {/* Handicap */}
            <ToggleRow
              title="Different time for Black"
              text="Give one player more time"
              value={f.blackDifferent}
              onChange={(v) => set({ blackDifferent: v, blackMinutes: f.minutes })}
            />
            {f.blackDifferent ? (
              <SmallStepper label="Black's minutes" value={f.blackMinutes} unit="min" min={1} max={180} step={minStep} onChange={(blackMinutes) => set({ blackMinutes })} />
            ) : null}

            {/* Extra time after N moves */}
            <ToggleRow
              title="Bonus time after a number of moves"
              text="e.g. +30 min after move 40"
              value={f.bonus}
              onChange={(bonus) => set({ bonus })}
            />
            {f.bonus ? (
              <>
                <SmallStepper label="After move" value={f.bonusMoves} unit="" min={1} max={200} step={secStep} onChange={(bonusMoves) => set({ bonusMoves })} />
                <SmallStepper label="Add" value={f.bonusMinutes} unit="min" min={1} max={180} step={minStep} onChange={(bonusMinutes) => set({ bonusMinutes })} />
              </>
            ) : null}

            {/* Name */}
            <View className="py-4">
              <Text className="mb-2 text-[15px] text-text">Name (optional)</Text>
              <TextInput
                value={f.name}
                onChangeText={(name) => set({ name })}
                placeholder="e.g. Club night"
                placeholderTextColor={colors.muted}
                className="rounded-xl bg-bg px-4 py-3 text-[16px] text-text"
                maxLength={30}
              />
            </View>
          </View>
        ) : null}

        {existing ? (
          <Pressable onPress={() => setDeleteOpen(true)} className="mt-5 items-center py-3">
            <Text className="text-[15px] font-semibold" style={{ color: colors.danger }}>
              Delete this time
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <View className="px-5 pb-6 pt-2">
        <Pressable
          onPress={save}
          className="flex-row items-center justify-center rounded-2xl py-4 active:opacity-90"
          style={{ backgroundColor: colors.text }}
        >
          <Text className="text-[17px] font-semibold text-white">
            Start {f.minutes}
            {f.blackDifferent ? `/${f.blackMinutes}` : ""} | {f.seconds}
          </Text>
        </Pressable>
      </View>

      <ConfirmModal
        visible={deleteOpen}
        icon="trash-outline"
        title="Delete this time?"
        message={`“${f.name.trim() || `${f.minutes} | ${f.seconds}`}” will be removed from My times.`}
        confirmText="Delete"
        danger
        onConfirm={del}
        onCancel={() => setDeleteOpen(false)}
      />
    </SafeAreaView>
  );
}

// Large  −  10 min  +  control.
function BigStepper({ label, value, unit, min, max, step, onChange }) {
  const by = (dir) => onChange(Math.min(max, Math.max(min, value + dir * step(value, dir))));
  return (
    <View className="items-center py-5">
      <Text className="text-[14px] text-muted">{label}</Text>
      <View className="mt-2 flex-row items-center">
        <RoundButton icon="remove" size={56} onPress={() => by(-1)} disabled={value <= min} label={`Less ${label}`} />
        <View className="w-[130px] flex-row items-baseline justify-center">
          <Text className="text-text" style={[digits, { fontSize: 56 }]}>
            {value}
          </Text>
          <Text className="ml-1 text-[15px] text-muted">{unit}</Text>
        </View>
        <RoundButton icon="add" size={56} onPress={() => by(1)} disabled={value >= max} label={`More ${label}`} />
      </View>
    </View>
  );
}

// Compact row version for the "More options" section.
function SmallStepper({ label, value, unit, min, max, step, onChange }) {
  const by = (dir) => onChange(Math.min(max, Math.max(min, value + dir * step(value, dir))));
  return (
    <View className="flex-row items-center justify-between border-b border-line py-3 pl-4">
      <Text className="text-[15px] text-text">{label}</Text>
      <View className="flex-row items-center">
        <RoundButton icon="remove" size={38} onPress={() => by(-1)} disabled={value <= min} label={`Less ${label}`} />
        <Text className="w-[72px] text-center text-text" style={[digits, { fontSize: 24, letterSpacing: 0 }]}>
          {value}
          {unit ? <Text className="text-[12px] text-muted"> {unit}</Text> : null}
        </Text>
        <RoundButton icon="add" size={38} onPress={() => by(1)} disabled={value >= max} label={`More ${label}`} />
      </View>
    </View>
  );
}

function RoundButton({ icon, size, onPress, disabled, label }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      hitSlop={6}
      className="items-center justify-center rounded-full bg-bg active:bg-line"
      style={{ width: size, height: size, opacity: disabled ? 0.35 : 1 }}
    >
      <Ionicons name={icon} size={size * 0.42} color={colors.text} />
    </Pressable>
  );
}

function ToggleRow({ title, text, value, onChange }) {
  return (
    <View className="flex-row items-center justify-between border-b border-line py-4">
      <View className="flex-1 pr-3">
        <Text className="text-[15px] text-text">{title}</Text>
        <Text className="mt-0.5 text-[12px] text-muted">{text}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.line, true: colors.accent }}
        thumbColor={colors.white}
        ios_backgroundColor={colors.line}
      />
    </View>
  );
}
