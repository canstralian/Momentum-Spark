import React, { useEffect, useState, useCallback } from "react";
import { View, StyleSheet, Image, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Spacing } from "@/constants/theme";
import { storage, Task } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Home">;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [lastTask, setLastTask] = useState<Task | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadLastTask();
    }, [])
  );

  const loadLastTask = async () => {
    const task = await storage.getLastTask();
    if (task && task.status !== "completed" && task.status !== "abandoned") {
      setLastTask(task);
    } else {
      setLastTask(null);
    }
  };

  const handleStartSomething = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("TaskInput");
  };

  const handleContinueLast = () => {
    if (lastTask) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      navigation.navigate("TaskInput", { continueTaskId: lastTask.id });
    }
  };

  const handleHistory = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("History");
  };

  const handleSettings = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("Settings");
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundRoot,
          paddingTop: insets.top + Spacing["5xl"],
          paddingBottom: insets.bottom + Spacing["2xl"],
        },
      ]}
    >
      <Animated.View entering={FadeIn.delay(100)} style={styles.content}>
        <View style={styles.header}>
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.logo}
          />
          <ThemedText style={styles.title}>2-Minute Launchpad</ThemedText>
          <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
            Start something. Completion is secondary.
          </ThemedText>
        </View>

        <View style={styles.buttons}>
          <PrimaryButton
            title="Start something"
            onPress={handleStartSomething}
            variant="primary"
            style={styles.primaryButton}
          />

          {lastTask ? (
            <PrimaryButton
              title={`Continue: ${lastTask.title.substring(0, 30)}${lastTask.title.length > 30 ? "..." : ""}`}
              onPress={handleContinueLast}
              variant="outline"
              style={styles.secondaryButton}
            />
          ) : null}
        </View>
      </Animated.View>

      <View style={styles.toolbar}>
        <Pressable
          style={({ pressed }) => [styles.toolbarButton, pressed && { opacity: 0.7 }]}
          onPress={handleHistory}
        >
          <Feather name="list" size={24} color={theme.text} />
          <ThemedText style={[styles.toolbarLabel, { color: theme.textSecondary }]}>
            History
          </ThemedText>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.toolbarButton, pressed && { opacity: 0.7 }]}
          onPress={handleSettings}
        >
          <Feather name="settings" size={24} color={theme.text} />
          <ThemedText style={[styles.toolbarLabel, { color: theme.textSecondary }]}>
            Settings
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing["3xl"],
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["5xl"],
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
  },
  buttons: {
    width: "100%",
    gap: Spacing.lg,
  },
  primaryButton: {
    width: "100%",
    height: 60,
  },
  secondaryButton: {
    width: "100%",
  },
  toolbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: Spacing["4xl"],
  },
  toolbarButton: {
    alignItems: "center",
    padding: Spacing.md,
  },
  toolbarLabel: {
    fontSize: 12,
    marginTop: Spacing.xs,
  },
});
