import React, { useState, useEffect } from "react";
import { View, StyleSheet, Switch, TextInput, ScrollView, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useTheme } from "@/hooks/useTheme";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { storage, Settings } from "@/lib/storage";

const AVATARS = [
  { id: 0, colors: ["#FF6B6B", "#4ECDC4"] },
  { id: 1, colors: ["#4ECDC4", "#51CF66"] },
  { id: 2, colors: ["#FFA07A", "#FF6B6B"] },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [settings, setSettings] = useState<Settings>({
    timerSound: true,
    hapticFeedback: true,
    privacyMode: false,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const loaded = await storage.getSettings();
    setSettings(loaded);
  };

  const updateSetting = async <K extends keyof Settings>(key: K, value: Settings[K]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await storage.saveSettings({ [key]: value });
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will delete all your tasks and history. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear Data",
          style: "destructive",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await storage.clearAll();
            loadSettings();
          },
        },
      ]
    );
  };

  const renderSectionHeader = (title: string) => (
    <ThemedText style={[styles.sectionHeader, { color: theme.textSecondary }]}>
      {title}
    </ThemedText>
  );

  const renderToggleRow = (
    label: string,
    value: boolean,
    onValueChange: (val: boolean) => void,
    icon: keyof typeof Feather.glyphMap
  ) => (
    <View style={[styles.row, { backgroundColor: theme.backgroundDefault }]}>
      <View style={styles.rowLeft}>
        <View style={[styles.iconContainer, { backgroundColor: theme.secondary + "20" }]}>
          <Feather name={icon} size={18} color={theme.secondary} />
        </View>
        <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.border, true: theme.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing["2xl"] }]}
    >
      {renderSectionHeader("PROFILE")}
      <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.avatarSection}>
          <ThemedText style={styles.label}>Avatar</ThemedText>
          <View style={styles.avatars}>
            {AVATARS.map((avatar) => (
              <Pressable
                key={avatar.id}
                style={({ pressed }) => [
                  styles.avatar,
                  {
                    backgroundColor: avatar.colors[0],
                    borderColor: settings.avatar === avatar.id ? theme.primary : "transparent",
                    borderWidth: 3,
                  },
                  pressed && { opacity: 0.8 },
                ]}
                onPress={() => updateSetting("avatar", avatar.id)}
              >
                <View
                  style={[
                    styles.avatarInner,
                    { backgroundColor: avatar.colors[1] },
                  ]}
                />
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.inputSection}>
          <ThemedText style={styles.label}>Display Name</ThemedText>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.backgroundSecondary,
                color: theme.text,
                borderColor: theme.border,
              },
            ]}
            placeholder="Your name (optional)"
            placeholderTextColor={theme.textSecondary}
            value={settings.displayName || ""}
            onChangeText={(text) => updateSetting("displayName", text)}
          />
        </View>
      </View>

      {renderSectionHeader("PREFERENCES")}
      <View style={styles.toggleGroup}>
        {renderToggleRow(
          "Timer Sound",
          settings.timerSound,
          (val) => updateSetting("timerSound", val),
          "volume-2"
        )}
        {renderToggleRow(
          "Haptic Feedback",
          settings.hapticFeedback,
          (val) => updateSetting("hapticFeedback", val),
          "smartphone"
        )}
      </View>

      {renderSectionHeader("PRIVACY")}
      <View style={styles.toggleGroup}>
        {renderToggleRow(
          "Privacy Mode",
          settings.privacyMode,
          (val) => updateSetting("privacyMode", val),
          "shield"
        )}
      </View>
      <ThemedText style={[styles.privacyNote, { color: theme.textSecondary }]}>
        When enabled, disables analytics and cloud sync features.
      </ThemedText>

      {renderSectionHeader("DATA")}
      <Pressable
        style={({ pressed }) => [
          styles.dangerButton,
          { backgroundColor: theme.backgroundDefault },
          pressed && { opacity: 0.8 },
        ]}
        onPress={handleClearData}
      >
        <Feather name="trash-2" size={18} color="#FF4444" />
        <ThemedText style={styles.dangerText}>Clear All Data</ThemedText>
      </Pressable>

      {renderSectionHeader("ABOUT")}
      <View style={[styles.aboutCard, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText style={[styles.aboutText, { color: theme.textSecondary }]}>
          2-Minute Launchpad v1.0.0
        </ThemedText>
        <ThemedText style={[styles.aboutText, { color: theme.textSecondary }]}>
          Start something. Completion is secondary.
        </ThemedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xl,
    marginLeft: Spacing.xs,
  },
  card: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  avatarSection: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: Spacing.sm,
  },
  avatars: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInner: {
    width: 28,
    height: 28,
    borderRadius: 14,
    opacity: 0.7,
  },
  inputSection: {},
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    padding: Spacing.md,
    fontSize: 16,
  },
  toggleGroup: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    ...Shadows.card,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  rowLabel: {
    fontSize: 16,
  },
  privacyNote: {
    fontSize: 12,
    marginTop: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  dangerText: {
    fontSize: 16,
    color: "#FF4444",
    fontWeight: "500",
  },
  aboutCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: "center",
    ...Shadows.card,
  },
  aboutText: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: Spacing.xs,
  },
});
