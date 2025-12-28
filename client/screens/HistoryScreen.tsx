import React, { useState, useCallback } from "react";
import { View, StyleSheet, FlatList, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { TaskCard, TaskStatus } from "@/components/TaskCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Spacing } from "@/constants/theme";
import { storage, Task, formatRelativeTime } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "History">;

interface TaskWithStats extends Task {
  sprintCount: number;
  successRate: number;
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [tasks, setTasks] = useState<TaskWithStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [])
  );

  const loadTasks = async () => {
    setIsLoading(true);
    try {
      const allTasks = await storage.getTasks();
      const tasksWithStats = await Promise.all(
        allTasks.map(async (task) => {
          const stats = await storage.getTaskStats(task.id);
          return { ...task, ...stats };
        })
      );
      setTasks(tasksWithStats);
    } catch (error) {
      console.error("Error loading tasks:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTaskPress = (task: TaskWithStats) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (task.status !== "completed" && task.status !== "abandoned") {
      navigation.navigate("TaskInput", { continueTaskId: task.id });
    }
  };

  const handleStartNew = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("TaskInput");
  };

  const getTaskStatus = (status: Task["status"]): TaskStatus => {
    if (status === "completed") return "completed";
    if (status === "abandoned") return "abandoned";
    return "in_progress";
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Feather name="inbox" size={64} color={theme.textSecondary} style={styles.emptyIcon} />
      <ThemedText style={[styles.emptyTitle, { color: theme.text }]}>
        No tasks yet
      </ThemedText>
      <ThemedText style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        Let's start something!
      </ThemedText>
      <PrimaryButton
        title="Start something"
        onPress={handleStartNew}
        variant="primary"
        style={styles.emptyButton}
      />
    </View>
  );

  const renderTask = ({ item }: { item: TaskWithStats }) => (
    <TaskCard
      title={item.title}
      sprintCount={item.sprintCount}
      successRate={item.successRate}
      lastAttempted={item.lastSprintAt ? formatRelativeTime(item.lastSprintAt) : formatRelativeTime(item.createdAt)}
      status={getTaskStatus(item.status)}
      onPress={() => handleTaskPress(item)}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        data={tasks}
        renderItem={renderTask}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + Spacing.lg },
          tasks.length === 0 && styles.emptyList,
        ]}
        ListEmptyComponent={!isLoading ? renderEmptyState : null}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  emptyList: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing["3xl"],
  },
  emptyIcon: {
    marginBottom: Spacing.xl,
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: 16,
    marginBottom: Spacing["2xl"],
    textAlign: "center",
  },
  emptyButton: {
    paddingHorizontal: Spacing["4xl"],
  },
});
