import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radii } from "../theme";

type Props<T extends string> = {
  value: T;
  options: T[];
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ value, options, onChange }: Props<T>) {
  return (
    <View style={styles.wrap}>
      {options.map((option) => {
        const active = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[styles.option, active && styles.active]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    backgroundColor: "#ECE7DF",
    borderRadius: radii.md,
    padding: 4,
    gap: 4
  },
  option: {
    flex: 1,
    minHeight: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  active: {
    backgroundColor: colors.surface
  },
  label: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  },
  activeLabel: {
    color: colors.ink
  }
});
