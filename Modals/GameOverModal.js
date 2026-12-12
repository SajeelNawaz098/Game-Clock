import { Modal, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, digits, fonts } from "../constants/theme";
import { formatClock } from "../lib/format";

// Shown when a player runs out of time: who won, and each side's moves and time.
export default function GameOverModal({ visible, winner, loser, names, moves, times, accent, onNewGame, onClose }) {
  if (winner === null || winner === undefined) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: "rgba(29,27,24,0.5)" }}>
        <View className="w-full max-w-[380px] overflow-hidden rounded-[28px] bg-card">
          {/* Winner banner */}
          <View className="items-center px-6 pb-6 pt-8" style={{ backgroundColor: accent.bg }}>
            <View className="h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.18)" }}>
              <Ionicons name="trophy" size={30} color={accent.fg} />
            </View>
            <Text className="mt-3 text-center" style={{ color: accent.fg, fontFamily: fonts.serif, fontSize: 28 }}>
              {names[winner]} wins
            </Text>
            <Text className="mt-1 text-center text-[14px]" style={{ color: accent.fg, opacity: 0.8 }}>
              {names[loser]} ran out of time
            </Text>
          </View>

          {/* Stats */}
          <View className="flex-row px-4 py-5">
            {[0, 1].map((i) => (
              <View key={i} className="flex-1 items-center">
                <Text className="text-[13px] font-semibold text-muted">{names[i]}</Text>
                <Text
                  style={[digits, { fontSize: 30, letterSpacing: 0, color: i === loser ? colors.danger : colors.text }]}
                >
                  {formatClock(times[i])}
                </Text>
                <Text className="text-[13px] text-muted">
                  {moves[i]} {moves[i] === 1 ? "move" : "moves"}
                </Text>
              </View>
            ))}
          </View>

          <View className="px-5 pb-5">
            <Pressable
              onPress={onNewGame}
              className="flex-row items-center justify-center rounded-2xl py-4 active:opacity-90"
              style={{ backgroundColor: colors.text }}
            >
              <Ionicons name="refresh" size={18} color={colors.white} />
              <Text className="ml-2 text-[16px] font-semibold text-white">New game</Text>
            </Pressable>
            <Pressable onPress={onClose} className="mt-2 items-center rounded-2xl py-3.5 active:bg-bg">
              <Text className="text-[16px] font-semibold text-text">Close</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
