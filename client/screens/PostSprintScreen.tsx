import React, { useState, useEffect } from "react";
import { View, StyleSheet, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { ChatBubble } from "@/components/ChatBubble";
import { PrimaryButton } from "@/components/PrimaryButton";
import { StuckOptionsSheet } from "@/components/StuckOptionsSheet";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage, generateId, Sprint } from "@/lib/storage";
import { apiRequest } from "@/lib/query-client";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "PostSprint">;
type PostSprintRouteProp = RouteProp<RootStackParamList, "PostSprint">;

export default function PostSprintScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<PostSprintRouteProp>();

  const { taskId, sprintId } = route.params;

  const [reflection, setReflection] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [showStuckSheet, setShowStuckSheet] = useState(false);
  const [currentSprint, setCurrentSprint] = useState<Sprint | null>(null);
  const [taskTitle, setTaskTitle] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const sprints = await storage.getSprints(taskId);
    const sprint = sprints.find((s) => s.id === sprintId);
    setCurrentSprint(sprint || null);

    const task = await storage.getTask(taskId);
    setTaskTitle(task?.title || "");
  };

  const handleSubmitReflection = async () => {
    if (!reflection.trim()) return;

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const response = await apiRequest("POST", "/api/next-step", {
        taskDescription: taskTitle,
        previousStep: currentSprint?.microStep || "",
        userReflection: reflection.trim(),
      });

      const data = await response.json();
      setAiResponse(data.nextStep);

      if (currentSprint) {
        await storage.saveSprint({
          ...currentSprint,
          userNote: reflection.trim(),
          aiResponse: data.nextStep,
        });
      }
    } catch (error) {
      console.error("Error getting next step:", error);
      setAiResponse("Take a moment to look at what you've accomplished so far. What's the tiniest next thing you could do?");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartNextSprint = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (aiResponse) {
      navigation.replace("Sprint", { taskId, microStep: aiResponse });
    }
  };

  const handleComplete = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await storage.updateTaskStatus(taskId, "completed");
    navigation.popToTop();
  };

  const handleStuckOption = async (optionId: string) => {
    setShowStuckSheet(false);
    setIsLoading(true);

    try {
      if (optionId === "exit") {
        await storage.updateTaskStatus(taskId, "abandoned");
        navigation.popToTop();
        return;
      }

      const response = await apiRequest("POST", "/api/next-step", {
        taskDescription: taskTitle,
        previousStep: currentSprint?.microStep || "",
        stuckOption: optionId,
      });

      const data = await response.json();
      navigation.replace("Sprint", { taskId, microStep: data.nextStep });
    } catch (error) {
      console.error("Error getting stuck step:", error);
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
        <ChatBubble message="What do you see now?" />

        {!aiResponse ? (
          <>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Blank page, feeling overwhelmed..."
              placeholderTextColor={theme.textSecondary}
              value={reflection}
              onChangeText={setReflection}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              editable={!isLoading}
            />

            <PrimaryButton
              title={isLoading ? "Thinking..." : "Tell me"}
              onPress={handleSubmitReflection}
              disabled={!reflection.trim() || isLoading}
              loading={isLoading}
              variant="primary"
              style={styles.submitButton}
            />
          </>
        ) : (
          <>
            <ChatBubble message={reflection} isUser delay={100} />
            <ChatBubble message={aiResponse} delay={300} />

            <View style={styles.actionButtons}>
              <PrimaryButton
                title="Start next 2 minutes"
                onPress={handleStartNextSprint}
                variant="primary"
                style={styles.primaryAction}
              />

              <View style={styles.secondaryActions}>
                <PrimaryButton
                  title="I'm stuck"
                  onPress={() => setShowStuckSheet(true)}
                  variant="outline"
                  style={styles.secondaryButton}
                />
                <PrimaryButton
                  title="All done"
                  onPress={handleComplete}
                  variant="secondary"
                  style={styles.secondaryButton}
                />
              </View>
            </View>
          </>
        )}
      </View>

      <StuckOptionsSheet
        visible={showStuckSheet}
        onClose={() => setShowStuckSheet(false)}
        onSelect={handleStuckOption}
      />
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
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    fontSize: 16,
    minHeight: 100,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  submitButton: {
    width: "100%",
  },
  actionButtons: {
    marginTop: Spacing["3xl"],
    gap: Spacing.lg,
  },
  primaryAction: {
    width: "100%",
  },
  secondaryActions: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  secondaryButton: {
    flex: 1,
  },
});
