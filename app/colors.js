import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSettings } from "../lib/settings";
import { DEFAULT_COLORS, RUNNING_COLORS, WAITING_COLORS, clockTheme } from "../lib/clockColors";
import { colors, digits, fonts, shadow } from "../constants/theme";

// Pick the colour of the running clock and of the stopped (waiting) clock.
export default function ClockColors() {
  const router = useRouter();
  const { colors: choice, setColors, resetColors } = useSettings();
  const theme = clockTheme(choice);
  const isDefault = choice.running === DEFAULT_COLORS.running && choice.waiting === DEFAULT_COLORS.waiting;

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top", "bottom"]}>
      <View className="flex-row items-center justify-between px-6 pb-1 pt-4">
        <Text className="text-text" style={{ fontFamily: fonts.serif, fontSize: 30 }}>
          Clock colours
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

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        {/* Live preview */}
        <View className="flex-row" style={{ gap: 10 }}>
          <PreviewHalf label="Running" time="4:57" bg={theme.run.bg} fg={theme.run.fg} />
          <PreviewHalf label="Waiting" time="5:00" bg={theme.wait.bg} fg={theme.wait.fg} dim />
        </View>

        <Swatches
          title="Running clock"
          hint="The player whose turn it is"
          options={RUNNING_COLORS}
          value={choice.running}
          onChange={(running) => setColors({ running })}
        />
        <Swatches
          title="Waiting clock"
          hint="The clock that is stopped"
          options={WAITING_COLORS}
          value={choice.waiting}
          onChange={(waiting) => setColors({ waiting })}
        />

        <View className="mt-6 flex-row items-center rounded-2xl px-4 py-3" style={{ backgroundColor: colors.card }}>
          <View className="h-5 w-5 rounded-full" style={{ backgroundColor: colors.danger }} />
          <Text className="ml-3 flex-1 text-[13px] text-muted">Under 20 seconds, the running clock always turns orange-red.</Text>
        </View>

        {!isDefault ? (
          <Pressable onPress={resetColors} className="mt-5 flex-row items-center justify-center py-3">
            <Ionicons name="refresh" size={16} color={colors.accent} />
            <Text className="ml-2 text-[15px] font-semibold" style={{ color: colors.accent }}>
              Back to default colours
            </Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <View className="px-5 pb-6 pt-2">
        <Pressable
          onPress={() => router.back()}
          className="items-center rounded-2xl py-4 active:opacity-90"
          style={{ backgroundColor: colors.text }}
        >
          <Text className="text-[17px] font-semibold text-white">Done</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function PreviewHalf({ label, time, bg, fg, dim }) {
  return (
    <View
      className="flex-1 items-center rounded-3xl py-6"
      style={[{ backgroundColor: bg }, bg.toUpperCase() === "#FFFFFF" ? shadow : null]}
    >
      <Text style={{ color: fg, opacity: 0.75, fontSize: 13, fontWeight: "600" }}>{label}</Text>
      <Text style={[digits, { color: fg, opacity: dim ? 0.45 : 1, fontSize: 44 }]}>{time}</Text>
    </View>
  );
}

function Swatches({ title, hint, options, value, onChange }) {
  return (
    <View className="mt-7">
      <Text className="text-[16px] font-bold text-text">{title}</Text>
      <Text className="mb-3 text-[12px] text-muted">{hint}</Text>
      <View className="flex-row flex-wrap" style={{ gap: 12 }}>
        {options.map((o) => {
          const on = o.id === value;
          return (
            <Pressable
              key={o.id}
              onPress={() => onChange(o.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={o.label}
              className="items-center"
              style={{ width: "21.5%" }}
            >
              <View
                className="rounded-full p-[3px]"
                style={{ borderWidth: 2.5, borderColor: on ? colors.text : "transparent" }}
              >
                <View
                  className="h-14 w-14 items-center justify-center rounded-full"
                  style={{ backgroundColor: o.bg, borderWidth: 1, borderColor: "rgba(29,27,24,0.1)" }}
                >
                  {on ? <Ionicons name="checkmark" size={22} color={o.fg} /> : null}
                </View>
              </View>
              <Text className="mt-1.5 text-[12px]" style={{ color: on ? colors.text : colors.muted, fontWeight: on ? "700" : "400" }}>
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
