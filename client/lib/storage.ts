import AsyncStorage from "@react-native-async-storage/async-storage";

const TASKS_KEY = "@launchpad_tasks";
const SPRINTS_KEY = "@launchpad_sprints";
const SETTINGS_KEY = "@launchpad_settings";

export interface Task {
  id: string;
  title: string;
  createdAt: string;
  status: "pending" | "in_progress" | "completed" | "abandoned";
  lastSprintAt?: string;
}

export interface Sprint {
  id: string;
  taskId: string;
  microStep: string;
  startedAt: string;
  completedAt?: string;
  outcome: "done" | "stuck" | "aborted";
  userNote?: string;
  aiResponse?: string;
}

export interface Settings {
  displayName?: string;
  avatar?: number;
  timerSound: boolean;
  hapticFeedback: boolean;
  privacyMode: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  timerSound: true,
  hapticFeedback: true,
  privacyMode: false,
};

export const storage = {
  async getTasks(): Promise<Task[]> {
    try {
      const data = await AsyncStorage.getItem(TASKS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting tasks:", error);
      return [];
    }
  },

  async getTask(id: string): Promise<Task | undefined> {
    const tasks = await this.getTasks();
    return tasks.find((t) => t.id === id);
  },

  async saveTask(task: Task): Promise<void> {
    try {
      const tasks = await this.getTasks();
      const index = tasks.findIndex((t) => t.id === task.id);
      if (index >= 0) {
        tasks[index] = task;
      } else {
        tasks.unshift(task);
      }
      const limitedTasks = tasks.slice(0, 20);
      await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(limitedTasks));
    } catch (error) {
      console.error("Error saving task:", error);
    }
  },

  async updateTaskStatus(taskId: string, status: Task["status"]): Promise<void> {
    const task = await this.getTask(taskId);
    if (task) {
      task.status = status;
      task.lastSprintAt = new Date().toISOString();
      await this.saveTask(task);
    }
  },

  async getLastTask(): Promise<Task | undefined> {
    const tasks = await this.getTasks();
    return tasks[0];
  },

  async getSprints(taskId?: string): Promise<Sprint[]> {
    try {
      const data = await AsyncStorage.getItem(SPRINTS_KEY);
      const sprints: Sprint[] = data ? JSON.parse(data) : [];
      if (taskId) {
        return sprints.filter((s) => s.taskId === taskId);
      }
      return sprints;
    } catch (error) {
      console.error("Error getting sprints:", error);
      return [];
    }
  },

  async saveSprint(sprint: Sprint): Promise<void> {
    try {
      const sprints = await this.getSprints();
      const index = sprints.findIndex((s) => s.id === sprint.id);
      if (index >= 0) {
        sprints[index] = sprint;
      } else {
        sprints.unshift(sprint);
      }
      await AsyncStorage.setItem(SPRINTS_KEY, JSON.stringify(sprints));
    } catch (error) {
      console.error("Error saving sprint:", error);
    }
  },

  async getSettings(): Promise<Settings> {
    try {
      const data = await AsyncStorage.getItem(SETTINGS_KEY);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch (error) {
      console.error("Error getting settings:", error);
      return DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settings: Partial<Settings>): Promise<void> {
    try {
      const current = await this.getSettings();
      const updated = { ...current, ...settings };
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving settings:", error);
    }
  },

  async getTaskStats(taskId: string): Promise<{ sprintCount: number; successRate: number }> {
    const sprints = await this.getSprints(taskId);
    const sprintCount = sprints.length;
    const successCount = sprints.filter((s) => s.outcome === "done").length;
    const successRate = sprintCount > 0 ? successCount / sprintCount : 0;
    return { sprintCount, successRate };
  },

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([TASKS_KEY, SPRINTS_KEY, SETTINGS_KEY]);
    } catch (error) {
      console.error("Error clearing storage:", error);
    }
  },
};

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
