import React, { useEffect, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withSequence,
  withSpring,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import * as Haptics from "expo-haptics";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface CircularTimerProps {
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isComplete: boolean;
  onComplete?: () => void;
}

const TIMER_SIZE = 200;
const STROKE_WIDTH = 8;
const RADIUS = (TIMER_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CircularTimer({
  totalSeconds,
  remainingSeconds,
  isRunning,
  isComplete,
  onComplete,
}: CircularTimerProps) {
  const { theme } = useTheme();
  const progress = useSharedValue(1);
  const scale = useSharedValue(1);
  const previousComplete = useSharedValue(false);

  const triggerHaptic = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  useEffect(() => {
    const targetProgress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
    progress.value = withTiming(targetProgress, {
      duration: 1000,
      easing: Easing.linear,
    });
  }, [remainingSeconds, totalSeconds]);

  useEffect(() => {
    if (isComplete && !previousComplete.value) {
      scale.value = withSequence(
        withSpring(1.15, { damping: 10, stiffness: 100 }),
        withSpring(1, { damping: 10, stiffness: 100 })
      );
      runOnJS(triggerHaptic)();
      if (onComplete) {
        runOnJS(onComplete)();
      }
    }
    previousComplete.value = isComplete;
  }, [isComplete]);

  const animatedCircleProps = useAnimatedProps(() => {
    return {
      strokeDashoffset: CIRCUMFERENCE * (1 - progress.value),
    };
  });

  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const timerColor = isComplete ? theme.success : theme.timer;

  return (
    <Animated.View style={[styles.container, animatedContainerStyle]}>
      <Svg width={TIMER_SIZE} height={TIMER_SIZE} style={styles.svg}>
        <Circle
          cx={TIMER_SIZE / 2}
          cy={TIMER_SIZE / 2}
          r={RADIUS}
          stroke={theme.border}
          strokeWidth={STROKE_WIDTH}
          fill="transparent"
        />
        <AnimatedCircle
          cx={TIMER_SIZE / 2}
          cy={TIMER_SIZE / 2}
          r={RADIUS}
          stroke={timerColor}
          strokeWidth={STROKE_WIDTH}
          fill="transparent"
          strokeDasharray={CIRCUMFERENCE}
          strokeLinecap="round"
          rotation={-90}
          origin={`${TIMER_SIZE / 2}, ${TIMER_SIZE / 2}`}
          animatedProps={animatedCircleProps}
        />
      </Svg>
      <View style={styles.timerTextContainer}>
        <ThemedText style={[styles.timerText, { color: timerColor }]}>
          {formatTime(remainingSeconds)}
        </ThemedText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: TIMER_SIZE,
    height: TIMER_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  svg: {
    position: "absolute",
  },
  timerTextContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  timerText: {
    fontSize: 72,
    fontWeight: "700",
  },
});
