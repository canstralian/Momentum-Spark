import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { ChatBubble } from "@/components/ChatBubble";
import { CircularTimer } from "@/components/CircularTimer";
import { PrimaryButton } from "@/components/PrimaryButton";
import { StuckOptionsSheet } from "@/components/StuckOptionsSheet";
import { Spacing } from "@/constants/theme";
import { storage, generateId, Sprint } from "@/lib/storage";
import { apiRequest } from "@/lib/query-client";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Sprint">;
type SprintRouteProp = RouteProp<RootStackParamList, "Sprint">;

const TIMER_DURATION = 120;

export default function SprintScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<SprintRouteProp>();

  const { taskId, microStep } = route.params;

  const [remainingSeconds, setRemainingSeconds] = useState(TIMER_DURATION);
  const [isRunning, setIsRunning] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const [showStuckSheet, setShowStuckSheet] = useState(false);
  const [sprintId] = useState(() => generateId());

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const sprint: Sprint = {
      id: sprintId,
      taskId,
      microStep,
      startedAt: new Date().toISOString(),
      outcome: "done",
    };
    storage.saveSprint(sprint);
  }, []);

  useEffect(() => {
    if (isRunning && remainingSeconds > 0) {
      timerRef.current = setTimeout(() => {
        setRemainingSeconds((prev) => prev - 1);
      }, 1000);
    } else if (remainingSeconds === 0 && !isComplete) {
      setIsComplete(true);
      setIsRunning(false);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isRunning, remainingSeconds]);

  const handleTimerComplete = useCallback(() => {
    setTimeout(() => {
      navigation.replace("PostSprint", { taskId, sprintId });
    }, 1500);
  }, [navigation, taskId, sprintId]);

  const handleDone = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    await storage.saveSprint({
      id: sprintId,
      taskId,
      microStep,
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      outcome: "done",
    });

    navigation.replace("PostSprint", { taskId, sprintId });
  };

  const handleStuck = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowStuckSheet(true);
  };

  const handleStuckOption = async (optionId: string) => {
    setShowStuckSheet(false);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    await storage.saveSprint({
      id: sprintId,
      taskId,
      microStep,
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      outcome: "stuck",
      userNote: optionId,
    });

    if (optionId === "exit") {
      await storage.updateTaskStatus(taskId, "abandoned");
      navigation.popToTop();
    } else {
      const task = await storage.getTask(taskId);
      
      try {
        const response = await apiRequest("POST", "/api/next-step", {
          taskDescription: task?.title || "",
          previousStep: microStep,
          stuckOption: optionId,
        });

        const data = await response.json();
        const nextStep = data.nextStep;

        navigation.replace("Sprint", { taskId, microStep: nextStep });
      } catch (error) {
        console.error("Error getting next step:", error);
        navigation.replace("PostSprint", { taskId, sprintId });
      }
    }
  };

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    storage.saveSprint({
      id: sprintId,
      taskId,
      microStep,
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      outcome: "aborted",
    });
    navigation.popToTop();
  };

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <Pressable
          onPress={handleClose}
          style={({ pressed }) => [styles.closeButton, pressed && { opacity: 0.7 }]}
        >
          <Feather name="x" size={24} color={theme.text} />
        </Pressable>
      ),
    });
  }, [navigation, theme]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundRoot,
          paddingTop: headerHeight + Spacing["3xl"],
          paddingBottom: insets.bottom + Spacing["2xl"],
        },
      ]}
    >
      <View style={styles.content}>
        <ChatBubble message={microStep} />

        <View style={styles.timerContainer}>
          <CircularTimer
            totalSeconds={TIMER_DURATION}
            remainingSeconds={remainingSeconds}
            isRunning={isRunning}
            isComplete={isComplete}
            onComplete={handleTimerComplete}
          />
        </View>
      </View>

      <View style={styles.buttons}>
        <PrimaryButton
          title="I'm stuck"
          onPress={handleStuck}
          variant="outline"
          style={styles.button}
        />
        <PrimaryButton
          title="Done"
          onPress={handleDone}
          variant="primary"
          style={styles.button}
        />
      </View>

      <StuckOptionsSheet
        visible={showStuckSheet}
        onClose={() => setShowStuckSheet(false)}
        onSelect={handleStuckOption}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  closeButton: {
    padding: Spacing.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing["2xl"],
    alignItems: "center",
  },
  timerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttons: {
    flexDirection: "row",
    paddingHorizontal: Spacing["2xl"],
    gap: Spacing.md,
  },
  button: {
    flex: 1,
  },
});
