import { Pressable, Text, View } from "react-native";
import { colors } from "../constants/theme";

export default function Segmented({ options, value, onChange }) {
  return (
    <View className="flex-row rounded-xl bg-bg p-1">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            className="flex-1 items-center rounded-lg py-2.5"
            style={on ? { backgroundColor: colors.card, elevation: 1 } : null}
          >
            <Text className="text-[13px]" style={{ color: on ? colors.text : colors.muted, fontWeight: on ? "600" : "400" }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
