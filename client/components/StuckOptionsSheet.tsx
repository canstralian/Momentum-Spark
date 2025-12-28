import React from "react";
import { View, StyleSheet, Pressable, Modal, Dimensions } from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import * as Haptics from "expo-haptics";

interface StuckOption {
  id: string;
  title: string;
  icon: keyof typeof Feather.glyphMap;
  description: string;
}

const STUCK_OPTIONS: StuckOption[] = [
  { id: "clarify", title: "Clarify", icon: "help-circle", description: "I need more details" },
  { id: "reduce", title: "Reduce Scope", icon: "minimize-2", description: "Make it smaller" },
  { id: "help", title: "Ask for Help", icon: "users", description: "Get someone's input" },
  { id: "exit", title: "Exit Gracefully", icon: "log-out", description: "Come back later" },
];

interface StuckOptionsSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (optionId: string) => void;
}

export function StuckOptionsSheet({ visible, onClose, onSelect }: StuckOptionsSheetProps) {
  const { theme, isDark } = useTheme();

  const handleSelect = (optionId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSelect(optionId);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose}>
          <BlurView
            intensity={20}
            tint={isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
        </Pressable>
        <Animated.View
          entering={SlideInDown.springify().damping(20)}
          style={[styles.sheet, { backgroundColor: theme.backgroundRoot }]}
        >
          <View style={styles.handle} />
          <ThemedText style={styles.title}>What's blocking you?</ThemedText>
          <View style={styles.optionsGrid}>
            {STUCK_OPTIONS.map((option) => (
              <Pressable
                key={option.id}
                style={({ pressed }) => [
                  styles.optionCard,
                  { backgroundColor: theme.backgroundDefault },
                  Shadows.card,
                  pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
                ]}
                onPress={() => handleSelect(option.id)}
              >
                <View style={[styles.iconContainer, { backgroundColor: theme.secondary + "20" }]}>
                  <Feather name={option.icon} size={24} color={theme.secondary} />
                </View>
                <ThemedText style={styles.optionTitle}>{option.title}</ThemedText>
                <ThemedText style={[styles.optionDescription, { color: theme.textSecondary }]}>
                  {option.description}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - Spacing["3xl"] * 2 - Spacing.md) / 2;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing["3xl"],
    paddingTop: Spacing.md,
    paddingBottom: Spacing["5xl"],
  },
  handle: {
    width: 36,
    height: 5,
    backgroundColor: "#D1D5DB",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  optionCard: {
    width: CARD_WIDTH,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  optionDescription: {
    fontSize: 12,
    textAlign: "center",
  },
});
