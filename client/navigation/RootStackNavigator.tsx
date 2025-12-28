import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useScreenOptions } from "@/hooks/useScreenOptions";

import HomeScreen from "@/screens/HomeScreen";
import TaskInputScreen from "@/screens/TaskInputScreen";
import SprintScreen from "@/screens/SprintScreen";
import PostSprintScreen from "@/screens/PostSprintScreen";
import HistoryScreen from "@/screens/HistoryScreen";
import SettingsScreen from "@/screens/SettingsScreen";

export type RootStackParamList = {
  Home: undefined;
  TaskInput: { continueTaskId?: string } | undefined;
  Sprint: { taskId: string; microStep: string };
  PostSprint: { taskId: string; sprintId: string };
  History: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();
  const opaqueScreenOptions = useScreenOptions({ transparent: false });

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TaskInput"
        component={TaskInputScreen}
        options={{ headerTitle: "" }}
      />
      <Stack.Screen
        name="Sprint"
        component={SprintScreen}
        options={{ 
          headerTitle: "",
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="PostSprint"
        component={PostSprintScreen}
        options={{ 
          headerTitle: "",
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={{ 
          ...opaqueScreenOptions,
          headerTitle: "History",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ 
          ...opaqueScreenOptions,
          headerTitle: "Settings",
        }}
      />
    </Stack.Navigator>
  );
}
