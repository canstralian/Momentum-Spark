import React from "react";
import { StyleSheet, Pressable, ViewStyle, ActivityIndicator } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";

interface PrimaryButtonProps {
  onPress?: () => void;
  title: string;
  style?: ViewStyle;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary" | "outline";
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PrimaryButton({
  onPress,
  title,
  style,
  disabled = false,
  loading = false,
  variant = "primary",
}: PrimaryButtonProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled && !loading) {
      scale.value = withSpring(0.96, { damping: 15, stiffness: 150 });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const getBackgroundColor = () => {
    if (variant === "primary") return theme.primary;
    if (variant === "secondary") return theme.secondary;
    return "transparent";
  };

  const getBorderColor = () => {
    if (variant === "outline") return theme.secondary;
    return "transparent";
  };

  const getTextColor = () => {
    if (variant === "outline") return theme.secondary;
    return "#FFFFFF";
  };

  const buttonHeight = variant === "primary" ? Spacing.buttonHeight : Spacing.buttonHeightSecondary;

  return (
    <AnimatedPressable
      onPress={disabled || loading ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: variant === "outline" ? 2 : 0,
          height: buttonHeight,
          opacity: disabled ? 0.4 : 1,
        },
        style,
        animatedStyle,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <ThemedText style={[styles.buttonText, { color: getTextColor() }]}>
          {title}
        </ThemedText>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing["2xl"],
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
