import { StyleSheet, Text, View } from "react-native";
import { colors, radii } from "../theme";

type Props = {
  label: string;
  value: string;
  tone?: "lake" | "berry" | "gold";
};

const toneMap = {
  lake: { bg: colors.lakeSoft, fg: colors.lake },
  berry: { bg: colors.berrySoft, fg: colors.berry },
  gold: { bg: "#F6E8C8", fg: "#8F661B" }
};

export function ProgressPill({ label, value, tone = "lake" }: Props) {
  const toneColor = toneMap[tone];
  return (
    <View style={[styles.wrap, { backgroundColor: toneColor.bg }]}>
      <Text style={[styles.value, { color: toneColor.fg }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 92
  },
  value: {
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: 0
  },
  label: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600"
  }
});
