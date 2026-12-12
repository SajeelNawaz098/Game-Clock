import { Modal, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts } from "../constants/theme";

// App-styled replacement for the system Alert: icon, title, message and two
// buttons. `danger` colours the icon and confirm button orange-red.
export default function ConfirmModal({
  visible,
  icon = "help-circle-outline",
  title,
  message,
  confirmText = "OK",
  cancelText = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}) {
  const tint = danger ? colors.danger : colors.accent;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      {/* Tapping the dimmed background cancels */}
      <Pressable onPress={onCancel} className="flex-1 items-center justify-center px-8" style={{ backgroundColor: "rgba(29,27,24,0.45)" }}>
        {/* Swallow taps on the card itself */}
        <Pressable onPress={() => {}} className="w-full max-w-[360px] items-center rounded-[28px] bg-card px-6 pb-5 pt-7">
          <View className="h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: danger ? "#FBE7DF" : colors.accentSoft }}>
            <Ionicons name={icon} size={30} color={tint} />
          </View>
          <Text className="mt-4 text-center text-text" style={{ fontFamily: fonts.serif, fontSize: 24 }}>
            {title}
          </Text>
          {message ? <Text className="mt-2 text-center text-[15px] leading-5 text-muted">{message}</Text> : null}

          <Pressable
            onPress={onConfirm}
            className="mt-6 w-full items-center rounded-2xl py-4 active:opacity-90"
            style={{ backgroundColor: danger ? colors.danger : colors.text }}
          >
            <Text className="text-[16px] font-semibold text-white">{confirmText}</Text>
          </Pressable>
          <Pressable onPress={onCancel} className="mt-2 w-full items-center rounded-2xl py-3.5 active:bg-bg">
            <Text className="text-[16px] font-semibold text-text">{cancelText}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
