import React from "react";
import { StyleSheet, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

export type TaskStatus = "completed" | "in_progress" | "abandoned";

interface TaskCardProps {
  title: string;
  sprintCount: number;
  successRate: number;
  lastAttempted: string;
  status: TaskStatus;
  onPress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const STATUS_COLORS = {
  completed: "#51CF66",
  in_progress: "#4ECDC4",
  abandoned: "#9BA1A6",
};

const STATUS_LABELS = {
  completed: "Completed",
  in_progress: "In Progress",
  abandoned: "Abandoned",
};

export function TaskCard({
  title,
  sprintCount,
  successRate,
  lastAttempted,
  status,
  onPress,
}: TaskCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const statusColor = STATUS_COLORS[status];
  const statusLabel = STATUS_LABELS[status];

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault },
        Shadows.card,
        animatedStyle,
      ]}
    >
      <View style={styles.header}>
        <ThemedText style={styles.title} numberOfLines={2}>
          {title}
        </ThemedText>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + "20" }]}>
          <ThemedText style={[styles.statusText, { color: statusColor }]}>
            {statusLabel}
          </ThemedText>
        </View>
      </View>
      <View style={styles.footer}>
        <ThemedText style={[styles.meta, { color: theme.textSecondary }]}>
          {sprintCount} sprint{sprintCount !== 1 ? "s" : ""} • {Math.round(successRate * 100)}% success
        </ThemedText>
        <ThemedText style={[styles.timestamp, { color: theme.textSecondary }]}>
          {lastAttempted}
        </ThemedText>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: "500",
    flex: 1,
    marginRight: Spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  meta: {
    fontSize: 13,
  },
  timestamp: {
    fontSize: 13,
  },
});
