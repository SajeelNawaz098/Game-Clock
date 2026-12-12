import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { PRESETS } from "../constants/presets";
import { useSettings } from "../lib/settings";
import { controlSummary, shortLabel } from "../lib/timeControl";
import { colors, digits, fonts, shadow } from "../constants/theme";

// Pick a time: one tap and you're back on the clock.
export default function ChooseTime() {
  const router = useRouter();
  const { control, setControl, saved } = useSettings();

  const use = (c) => {
    setControl(c);
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top", "bottom"]}>
      <View className="flex-row items-center justify-between px-6 pb-1 pt-4">
        <Text className="text-text" style={{ fontFamily: fonts.serif, fontSize: 30 }}>
          Choose time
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
      <Text className="px-6 text-[14px] text-muted">Minutes | seconds added each move</Text>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        {/* Presets */}
        <View className="flex-row flex-wrap" style={{ gap: 10 }}>
          {PRESETS.map((p) => {
            const on = control.id === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => use(p)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                className="items-center rounded-2xl py-5"
                style={[{ width: "31.4%", backgroundColor: on ? colors.accent : colors.card }, on ? null : shadow]}
              >
                <Text style={[digits, { fontSize: 28, color: on ? colors.white : colors.text }]}>{shortLabel(p)}</Text>
                <Text className="mt-1 text-[12px]" style={{ color: on ? "rgba(255,255,255,0.85)" : colors.muted }}>
                  {p.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Saved custom times (only shown once you have some) */}
        {saved.length ? (
          <>
            <Text className="mb-3 mt-8 text-[13px] font-bold uppercase tracking-[1px] text-muted">My times</Text>
            <View className="rounded-2xl bg-card" style={shadow}>
              {saved.map((c, i) => {
                const on = control.id === c.id;
                return (
                  <View key={c.id} className={`flex-row items-center ${i ? "border-t border-line" : ""}`}>
                    <Pressable onPress={() => use(c)} className="flex-1 flex-row items-center py-4 pl-4 active:opacity-60">
                      <Ionicons
                        name={on ? "checkmark-circle" : "ellipse-outline"}
                        size={24}
                        color={on ? colors.accent : colors.line}
                      />
                      <View className="ml-3 flex-1">
                        <Text className="text-[16px] font-semibold text-text" numberOfLines={1}>
                          {c.name || shortLabel(c)}
                        </Text>
                        <Text className="text-[12px] text-muted" numberOfLines={1}>
                          {controlSummary(c)}
                        </Text>
                      </View>
                    </Pressable>
                    <Pressable
                      onPress={() => router.push({ pathname: "/custom", params: { id: c.id } })}
                      accessibilityLabel="Edit"
                      hitSlop={6}
                      className="px-4 py-4"
                    >
                      <Text className="text-[14px] font-semibold" style={{ color: colors.accent }}>
                        Edit
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </>
        ) : null}
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 bg-bg px-5 pb-6 pt-3">
        <Pressable
          onPress={() => router.push("/custom")}
          className="flex-row items-center justify-center rounded-2xl py-4 active:opacity-90"
          style={{ backgroundColor: colors.text }}
        >
          <Ionicons name="add" size={22} color={colors.white} />
          <Text className="ml-2 text-[16px] font-semibold text-white">Custom time</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
