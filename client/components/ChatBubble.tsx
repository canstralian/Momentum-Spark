import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import Animated, {
  FadeInUp,
  useReducedMotion,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface ChatBubbleProps {
  message: string;
  isUser?: boolean;
  style?: ViewStyle;
  delay?: number;
}

export function ChatBubble({ message, isUser = false, style, delay = 0 }: ChatBubbleProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();

  const bubbleStyle = isUser
    ? { backgroundColor: theme.primary, alignSelf: "flex-end" as const }
    : { backgroundColor: theme.backgroundDefault, alignSelf: "flex-start" as const };

  const textColor = isUser ? "#FFFFFF" : theme.text;

  return (
    <Animated.View
      entering={reducedMotion ? undefined : FadeInUp.delay(delay).duration(200).springify()}
      style={[styles.bubble, bubbleStyle, Shadows.chatBubble, style]}
    >
      <ThemedText style={[styles.text, { color: textColor }]}>
        {message}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: "90%",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  text: {
    fontSize: 16,
  },
});
