import React, { useState, useEffect } from "react";
import { View, StyleSheet, TextInput, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { PrimaryButton } from "@/components/PrimaryButton";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage, generateId, Task } from "@/lib/storage";
import { apiRequest } from "@/lib/query-client";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "TaskInput">;
type TaskInputRouteProp = RouteProp<RootStackParamList, "TaskInput">;

export default function TaskInputScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<TaskInputRouteProp>();

  const [taskText, setTaskText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [existingTask, setExistingTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (route.params?.continueTaskId) {
      loadExistingTask(route.params.continueTaskId);
    }
  }, [route.params?.continueTaskId]);

  const loadExistingTask = async (taskId: string) => {
    const task = await storage.getTask(taskId);
    if (task) {
      setExistingTask(task);
      setTaskText(task.title);
    }
  };

  const handleGenerateMicroStep = async () => {
    if (!taskText.trim()) return;

    setIsLoading(true);
    setError(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const response = await apiRequest("POST", "/api/generate-microstep", {
        taskDescription: taskText.trim(),
      });

      const data = await response.json();
      const microStep = data.microStep;

      let taskId = existingTask?.id;

      if (!taskId) {
        const newTask: Task = {
          id: generateId(),
          title: taskText.trim(),
          createdAt: new Date().toISOString(),
          status: "in_progress",
          lastSprintAt: new Date().toISOString(),
        };
        await storage.saveTask(newTask);
        taskId = newTask.id;
      } else {
        await storage.updateTaskStatus(taskId, "in_progress");
      }

      navigation.replace("Sprint", { taskId, microStep });
    } catch (err) {
      console.error("Error generating micro-step:", err);
      setError("Could not generate a micro-step. Please try again.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.contentContainer,
        {
          paddingTop: headerHeight + Spacing["2xl"],
          paddingBottom: insets.bottom + Spacing["2xl"],
        },
      ]}
    >
      <View style={styles.content}>
        <ThemedText style={styles.prompt}>What do you need to start?</ThemedText>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundDefault,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          placeholder="e.g., Finish expenses..."
          placeholderTextColor={theme.textSecondary}
          value={taskText}
          onChangeText={setTaskText}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
          editable={!isLoading}
        />

        <ThemedText style={[styles.helper, { color: theme.textSecondary }]}>
          (Be specific, but don't overthink it)
        </ThemedText>

        {error ? (
          <View style={[styles.errorContainer, { backgroundColor: "#FF6B6B20" }]}>
            <ThemedText style={[styles.errorText, { color: "#FF6B6B" }]}>
              {error}
            </ThemedText>
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          title={isLoading ? "Generating..." : "Generate micro-step"}
          onPress={handleGenerateMicroStep}
          disabled={!taskText.trim() || isLoading}
          loading={isLoading}
          variant="primary"
          style={styles.button}
        />
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing["2xl"],
  },
  content: {
    flex: 1,
  },
  prompt: {
    fontSize: 18,
    fontWeight: "500",
    marginBottom: Spacing.xl,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    fontSize: 16,
    minHeight: 140,
    marginBottom: Spacing.sm,
  },
  helper: {
    fontSize: 13,
    fontStyle: "italic",
  },
  errorContainer: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
  },
  errorText: {
    fontSize: 14,
    textAlign: "center",
  },
  footer: {
    marginTop: Spacing.xl,
  },
  button: {
    width: "100%",
  },
});
