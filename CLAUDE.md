# CLAUDE.md - AI Assistant Guide for 2-Minute Launchpad

This document provides comprehensive guidance for AI assistants working on the 2-Minute Launchpad codebase.

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Tech Stack](#architecture--tech-stack)
3. [Project Structure](#project-structure)
4. [Development Workflow](#development-workflow)
5. [Key Conventions & Patterns](#key-conventions--patterns)
6. [Data Storage & Models](#data-storage--models)
7. [API Endpoints](#api-endpoints)
8. [Component Architecture](#component-architecture)
9. [Navigation Flow](#navigation-flow)
10. [Styling & Theming](#styling--theming)
11. [Common Development Tasks](#common-development-tasks)
12. [Important Considerations](#important-considerations)
13. [Testing Strategy](#testing-strategy)
14. [Deployment](#deployment)

---

## Project Overview

**2-Minute Launchpad** is an AI-powered task breakdown mobile application built with React Native and Expo. The app helps users overcome procrastination by breaking down any task into achievable 2-minute micro-steps using OpenAI's GPT-4o-mini.

### Core Concept
- User enters a task they're avoiding
- AI generates a single 2-minute micro-step
- User completes the step with a timer
- After completion, user reflects and gets the next micro-step
- Iterative sprints build momentum

### Key Characteristics
- **Local-first**: All user data stored in AsyncStorage (no authentication)
- **Single-user**: Personal productivity utility
- **AI-driven**: OpenAI integration for micro-step generation
- **Mobile-focused**: React Native with web support via Expo
- **Minimalist**: Simple, energizing UI with coral/teal color scheme

---

## Architecture & Tech Stack

### Frontend (Client)
```
React Native 0.81.5 + Expo 54.0
├── Navigation: React Navigation (native-stack, bottom-tabs)
├── State Management: React Query (TanStack) v5.90
├── Animations: React Native Reanimated v4.1
├── Storage: AsyncStorage (local persistence)
├── Validation: Zod + zod-validation-error
├── SVG: react-native-svg
├── UI Libraries: Expo modules (blur, haptics, symbols, etc.)
└── Language: TypeScript 5.9
```

### Backend (Server)
```
Express.js 4.21 + Node.js
├── Runtime: tsx (TypeScript execution)
├── AI: OpenAI API (gpt-4o-mini)
├── Database: PostgreSQL + Drizzle ORM 0.39.3 (configured but unused)
├── WebSocket: ws v8.18
├── Proxy: http-proxy-middleware
├── Utilities: p-limit, p-retry
└── Bundler: esbuild
```

### Development Tools
- **TypeScript**: Strict mode with path aliases (`@/*`, `@shared/*`)
- **Linting**: ESLint + Prettier (Expo config)
- **Build**: Expo Metro bundler + esbuild (server)

---

## Project Structure

```
Momentum-Spark/
│
├── client/                      # React Native/Expo application
│   ├── App.tsx                  # Root component with providers
│   ├── index.js                 # Entry point
│   │
│   ├── screens/                 # Full-page UI screens (6 total)
│   │   ├── HomeScreen.tsx       # Task initiation hub
│   │   ├── TaskInputScreen.tsx  # Task entry + AI generation
│   │   ├── SprintScreen.tsx     # 2-minute timer view
│   │   ├── PostSprintScreen.tsx # Reflection + next-step
│   │   ├── HistoryScreen.tsx    # Task history (last 20 tasks)
│   │   └── SettingsScreen.tsx   # User preferences
│   │
│   ├── components/              # Reusable UI components (14 total)
│   │   ├── CircularTimer.tsx    # Animated circular progress timer
│   │   ├── ChatBubble.tsx       # AI coach message display
│   │   ├── StuckOptionsSheet.tsx # Bottom sheet for stuck states
│   │   ├── TaskCard.tsx         # Task display card
│   │   ├── PrimaryButton.tsx    # Button variants (primary/outline)
│   │   ├── ThemedText.tsx       # Theme-aware text component
│   │   ├── ThemedView.tsx       # Theme-aware container
│   │   ├── ErrorBoundary.tsx    # Error catching wrapper
│   │   ├── ErrorFallback.tsx    # Error UI fallback
│   │   └── [Others: Card, Spacer, HeaderTitle, KeyboardAwareScrollViewCompat]
│   │
│   ├── navigation/
│   │   └── RootStackNavigator.tsx # Navigation stack configuration
│   │
│   ├── hooks/                   # Custom React hooks
│   │   ├── useTheme.ts          # Theme context hook
│   │   ├── useColorScheme.ts    # Platform color scheme detection
│   │   └── useScreenOptions.ts  # Navigation options
│   │
│   ├── lib/
│   │   ├── storage.ts           # AsyncStorage wrapper (Tasks, Sprints, Settings)
│   │   └── query-client.ts      # React Query config + API utilities
│   │
│   └── constants/
│       └── theme.ts             # Design tokens (colors, spacing, typography)
│
├── server/                      # Express.js backend
│   ├── index.ts                 # Express app setup, middleware, routes
│   ├── routes.ts                # API endpoints (2 main routes)
│   ├── storage.ts               # Placeholder (unused)
│   ├── templates/
│   │   └── landing-page.html    # Web landing page
│   └── replit_integrations/
│       └── batch/
│           ├── index.ts         # Batch processing exports
│           └── utils.ts         # Retry logic, rate limiting
│
├── shared/                      # Shared types/schemas
│   └── schema.ts                # Currently empty placeholder
│
├── scripts/
│   └── build.js                 # Expo static build script
│
├── assets/                      # Images and static assets
├── attached_assets/             # Additional assets
│
└── Configuration Files
    ├── package.json             # Dependencies & scripts
    ├── tsconfig.json            # TypeScript config with path aliases
    ├── app.json                 # Expo app configuration
    ├── drizzle.config.ts        # PostgreSQL connection settings
    ├── babel.config.js          # Babel with module resolver
    ├── eslint.config.js         # ESLint + Prettier config
    ├── .replit                  # Replit deployment config
    └── design_guidelines.md     # UI/UX specifications
```

### Path Aliases
TypeScript and Babel are configured with the following aliases:
- `@/*` → `client/*`
- `@shared/*` → `shared/*`

**Example:**
```typescript
import { storage } from '@/lib/storage';
import { TaskSchema } from '@shared/schema';
```

---

## Development Workflow

### Available Scripts

#### Frontend Development
```bash
# Start Expo dev server (port 8081)
npm run expo:dev

# Build static Expo app
npm run expo:static:build
```

#### Backend Development
```bash
# Start Express dev server (port 5000)
npm run server:dev

# Build server bundle
npm run server:build

# Run production server
npm run server:prod
```

#### Database Operations
```bash
# Sync Drizzle schema to PostgreSQL
npm run db:push
```

#### Code Quality
```bash
# Run ESLint
npm run lint

# Auto-fix linting issues
npm run lint:fix

# TypeScript type checking (no emit)
npm run check:types

# Check code formatting
npm run check:format

# Format code with Prettier
npm run format
```

### Development Ports
- **5000**: Express API server
- **8081**: Expo Metro bundler (dev only)

### Environment Variables
The codebase uses Replit environment variables:
- `REPLIT_DEV_DOMAIN`: Development domain for Expo
- `NODE_ENV`: `development` or `production`
- OpenAI API key (not explicitly defined in config files)

---

## Key Conventions & Patterns

### 1. Component Organization

**Screens** (in `client/screens/`):
- Full-page components
- Use `useScreenOptions` hook for navigation headers
- Wrap content in `ThemedView` for consistent theming
- Include proper safe area handling

**Components** (in `client/components/`):
- Reusable, composable UI elements
- Prefix themed components with `Themed` (e.g., `ThemedText`, `ThemedView`)
- Use `memo` for performance-critical components
- Export both component and any related types

### 2. TypeScript Patterns

**Strict typing everywhere:**
```typescript
// Good: Explicit types
interface TaskCardProps {
  task: Task;
  onPress: (taskId: string) => void;
}

// Good: Zod schema validation
const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(['pending', 'in_progress', 'completed', 'abandoned']),
});
```

**Use type inference where appropriate:**
```typescript
// Good: Inferred from storage function
const tasks = await storage.getTasks();
```

### 3. Async/Await Patterns

**Always use try-catch for async operations:**
```typescript
// Good
try {
  const result = await apiClient.generateMicroStep({ taskDescription });
  setMicroStep(result.microStep);
} catch (error) {
  console.error('Failed to generate micro-step:', error);
  // Show user-friendly error message
}
```

### 4. Storage Conventions

**All data persistence goes through `client/lib/storage.ts`:**
```typescript
import { storage } from '@/lib/storage';

// Tasks
await storage.getTasks();
await storage.saveTask(task);
await storage.updateTask(taskId, updates);
await storage.deleteTask(taskId);

// Sprints
await storage.getSprints(taskId);
await storage.saveSprint(sprint);

// Settings
await storage.getSettings();
await storage.saveSettings(settings);
```

### 5. API Patterns

**Use React Query for server state:**
```typescript
import { apiClient } from '@/lib/query-client';

// Mutation pattern
const generateMutation = useMutation({
  mutationFn: apiClient.generateMicroStep,
  onSuccess: (data) => {
    // Handle success
  },
  onError: (error) => {
    // Handle error
  },
});

// Usage
generateMutation.mutate({ taskDescription });
```

### 6. Navigation Patterns

**Stack-based navigation only:**
```typescript
// Navigate forward
navigation.navigate('TaskInput');

// Replace current screen
navigation.replace('Sprint', { microStep, taskId });

// Go back
navigation.goBack();

// Navigate to root
navigation.navigate('Home');
```

### 7. Theme Usage

**Always use theme constants:**
```typescript
import { AppColors, AppSpacing, AppTypography } from '@/constants/theme';

// Good
<Text style={{ color: AppColors.primary, fontSize: AppTypography.sizes.body }}>

// Bad - hardcoded values
<Text style={{ color: '#FF6B6B', fontSize: 16 }}>
```

### 8. Animation Patterns

**Use Reanimated for complex animations:**
```typescript
import { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

const progress = useSharedValue(0);

const animatedStyle = useAnimatedStyle(() => ({
  opacity: withTiming(progress.value, { duration: 300 }),
}));
```

### 9. Error Handling

**Wrap screens in ErrorBoundary:**
```typescript
<ErrorBoundary>
  <YourScreen />
</ErrorBoundary>
```

**Show user-friendly error messages:**
```typescript
// Good: User-friendly message
Alert.alert('Could not generate micro-step', 'Please try again in a moment.');

// Bad: Technical error message
Alert.alert('Error', error.message);
```

---

## Data Storage & Models

### Storage Architecture

**Local-first with AsyncStorage:**
- All user data stored on device
- No server-side user database
- No authentication required
- PostgreSQL setup exists but is **unused**

### Data Models

#### Task
```typescript
interface Task {
  id: string;                    // UUID
  title: string;                 // User's task description
  createdAt: string;             // ISO timestamp
  status: 'pending' | 'in_progress' | 'completed' | 'abandoned';
  lastSprintAt?: string;         // ISO timestamp of last sprint
}
```

**Storage key:** `@momentum_tasks`

#### Sprint
```typescript
interface Sprint {
  id: string;                    // UUID
  taskId: string;                // Reference to Task.id
  microStep: string;             // AI-generated micro-step
  startedAt: string;             // ISO timestamp
  completedAt?: string;          // ISO timestamp
  outcome: 'done' | 'stuck' | 'aborted';
  userNote?: string;             // User's reflection
  aiResponse?: string;           // AI's next-step response
}
```

**Storage key:** `@momentum_sprints`

#### Settings
```typescript
interface Settings {
  displayName?: string;          // User's display name
  avatar?: number;               // Avatar preset index (0-2)
  timerSound: boolean;           // Timer completion sound
  hapticFeedback: boolean;       // Haptic feedback on interactions
  privacyMode: boolean;          // Disable analytics/cloud sync
}
```

**Storage key:** `@momentum_settings`

### Database (Unused)

**Configuration exists in `drizzle.config.ts`:**
- PostgreSQL connection string from environment
- Migration directory: `./migrations`
- Schema directory: `./shared`

**Note:** The database is configured but not actively used. All data is in AsyncStorage. If implementing server-side features, activate the Drizzle setup in `shared/schema.ts`.

---

## API Endpoints

### Base URL
- Development: `http://localhost:5000` or `https://$REPLIT_DEV_DOMAIN:5000`
- Production: Configured via Replit environment

### Endpoints

#### `POST /api/generate-microstep`

Generate the first micro-step for a task.

**Request:**
```typescript
{
  taskDescription: string;
}
```

**Response:**
```typescript
{
  microStep: string;
}
```

**Example:**
```typescript
await apiClient.generateMicroStep({
  taskDescription: "Finish quarterly expense report"
});
// Returns: { microStep: "Open your expenses folder and find this quarter's receipts" }
```

**Implementation:** Uses OpenAI GPT-4o-mini with system prompt emphasizing 2-minute achievable steps and supportive coaching tone.

---

#### `POST /api/next-step`

Generate the next micro-step based on user reflection or handle stuck states.

**Request:**
```typescript
{
  taskDescription: string;
  previousStep: string;
  userReflection?: string;       // User's reflection after completing step
  stuckOption?: 'clarify' | 'reduce_scope' | 'ask_for_help' | 'exit_gracefully';
}
```

**Response:**
```typescript
{
  nextStep: string;
}
```

**Example (reflection):**
```typescript
await apiClient.nextStep({
  taskDescription: "Finish quarterly expense report",
  previousStep: "Open your expenses folder",
  userReflection: "Found the folder, lots of receipts"
});
// Returns: { nextStep: "Pick 5 receipts and enter them into the spreadsheet" }
```

**Example (stuck):**
```typescript
await apiClient.nextStep({
  taskDescription: "Finish quarterly expense report",
  previousStep: "Open your expenses folder",
  stuckOption: "reduce_scope"
});
// Returns: { nextStep: "Just enter today's receipts, forget the rest for now" }
```

---

#### Static Routes

**`GET /`**
- Detects Expo client via headers
- Serves HTML landing page or Expo manifest

**`GET /assets/*`**
- Serves static assets (images, etc.)

**`GET /manifest`**
- Serves Expo manifest for iOS/Android clients

---

## Component Architecture

### Screen Components

All screens follow this pattern:

```typescript
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useScreenOptions } from '@/hooks/useScreenOptions';

export default function ExampleScreen() {
  const screenOptions = useScreenOptions();

  return (
    <ThemedView style={styles.container}>
      {/* Screen content */}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
```

### Key Components Reference

#### `CircularTimer` (client/components/CircularTimer.tsx)
Animated SVG-based circular progress timer.

**Props:**
```typescript
{
  duration: number;              // Timer duration in seconds (default: 120)
  onComplete?: () => void;       // Callback when timer completes
  isRunning: boolean;            // Control timer state
}
```

**Usage:**
```typescript
<CircularTimer
  duration={120}
  isRunning={timerRunning}
  onComplete={() => setTimerComplete(true)}
/>
```

---

#### `ChatBubble` (client/components/ChatBubble.tsx)
AI coach message display with slide-up animation.

**Props:**
```typescript
{
  message: string;
  variant?: 'ai' | 'user';       // Default: 'ai'
}
```

**Usage:**
```typescript
<ChatBubble message={microStep} variant="ai" />
```

---

#### `StuckOptionsSheet` (client/components/StuckOptionsSheet.tsx)
Bottom sheet with stuck handling options.

**Props:**
```typescript
{
  visible: boolean;
  onClose: () => void;
  onOptionSelect: (option: 'clarify' | 'reduce_scope' | 'ask_for_help' | 'exit_gracefully') => void;
}
```

**Usage:**
```typescript
<StuckOptionsSheet
  visible={showStuckSheet}
  onClose={() => setShowStuckSheet(false)}
  onOptionSelect={handleStuckOption}
/>
```

---

#### `PrimaryButton` (client/components/PrimaryButton.tsx)
Themed button with primary/outline variants.

**Props:**
```typescript
{
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline'; // Default: 'primary'
  disabled?: boolean;
  loading?: boolean;
}
```

**Usage:**
```typescript
<PrimaryButton
  title="Start Sprint"
  onPress={handleStart}
  variant="primary"
/>
```

---

#### `ThemedText` / `ThemedView`
Automatically adapt to light/dark mode using theme context.

**Usage:**
```typescript
<ThemedView style={styles.container}>
  <ThemedText style={styles.title}>Hello</ThemedText>
</ThemedView>
```

---

## Navigation Flow

### Stack Structure

```
RootStackNavigator (NativeStack)
├── Home              # Initial route, task hub
├── TaskInput         # Task entry screen
├── Sprint            # Timer + micro-step display
├── PostSprint        # Reflection + next-step
├── History           # Task history list
└── Settings          # User preferences
```

### Navigation Patterns

**Linear Flow (typical user journey):**
```
Home → TaskInput → Sprint → PostSprint → Sprint → ... → Home
```

**Side Navigation:**
```
Home → History (list) → TaskDetails (future)
Home → Settings
```

### Screen Options

Configured in `client/hooks/useScreenOptions.ts`:
- Transparent headers for immersive UI
- Custom back button styling
- Safe area handling
- Platform-specific adjustments

**Important:** No bottom tabs. All navigation is stack-based with explicit navigation buttons.

---

## Styling & Theming

### Design System

**Color Palette** (from `client/constants/theme.ts`):
```typescript
AppColors = {
  primary: '#FF6B6B',        // Coral - primary CTAs
  secondary: '#4ECDC4',      // Teal - secondary actions
  background: '#FFFEF9',     // Warm white
  textPrimary: '#2D3748',    // Soft black
  textSecondary: '#718096',  // Medium gray
  timer: '#FFA07A',          // Light salmon
  success: '#51CF66',        // Fresh green
  cardBackground: '#FFFFFF', // Pure white
  border: '#E2E8F0',         // Light gray
}
```

**Spacing Scale** (8px base unit):
```typescript
AppSpacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 40,
}
```

**Typography**:
- **Headers**: Work Sans (Bold, Semibold)
- **Body**: Inter (Regular, Medium)

**Font Sizes:**
```typescript
AppTypography.sizes = {
  title: 28,
  timer: 72,
  body: 16,
  button: 16,
  helper: 13,
  small: 11,
}
```

### Component Styling Conventions

**1. Use StyleSheet.create:**
```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: AppSpacing.m,
  },
});
```

**2. Reference theme constants:**
```typescript
// Good
backgroundColor: AppColors.primary

// Bad
backgroundColor: '#FF6B6B'
```

**3. Responsive sizing:**
```typescript
// Use percentages for flexible layouts
width: '90%',

// Use fixed sizes for consistent elements
height: 56,  // Button height
```

**4. Shadow patterns (iOS/Android compatible):**
```typescript
shadow: {
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.08,
  shadowRadius: 8,
  elevation: 2,  // Android
}
```

### Animation Guidelines

**Chat Bubble Entrance:**
- Duration: 200ms
- Easing: ease-out
- Transform: translateY(20) → translateY(0) + fade-in

**Timer Completion:**
- Scale animation: 1.0 → 1.15 → 1.0
- Color change: timer → success
- Haptic feedback: notification.success

**Stuck Options Sheet:**
- Slide-up: 300ms, ease-out
- Backdrop: frosted background (Expo Blur)

---

## Common Development Tasks

### Adding a New Screen

1. Create screen file in `client/screens/`:
```typescript
// client/screens/NewScreen.tsx
import { ThemedView } from '@/components/ThemedView';
import { useScreenOptions } from '@/hooks/useScreenOptions';

export default function NewScreen() {
  const screenOptions = useScreenOptions();

  return (
    <ThemedView style={{ flex: 1 }}>
      {/* Content */}
    </ThemedView>
  );
}
```

2. Add to navigator in `client/navigation/RootStackNavigator.tsx`:
```typescript
<Stack.Screen
  name="NewScreen"
  component={NewScreen}
  options={{ title: 'New Screen' }}
/>
```

3. Navigate from another screen:
```typescript
navigation.navigate('NewScreen');
```

---

### Adding a New API Endpoint

1. Define endpoint in `server/routes.ts`:
```typescript
app.post('/api/new-endpoint', async (req, res) => {
  try {
    const { param } = req.body;
    // Handle request
    res.json({ result: 'success' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

2. Add client function in `client/lib/query-client.ts`:
```typescript
export const apiClient = {
  // ... existing methods
  newEndpoint: async (params: { param: string }) => {
    const response = await fetch(`${API_BASE_URL}/api/new-endpoint`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return response.json();
  },
};
```

3. Use in component with React Query:
```typescript
const mutation = useMutation({
  mutationFn: apiClient.newEndpoint,
});

mutation.mutate({ param: 'value' });
```

---

### Adding New Storage Data

1. Define interface in `client/lib/storage.ts`:
```typescript
interface NewData {
  id: string;
  value: string;
}
```

2. Add storage functions:
```typescript
export const storage = {
  // ... existing methods

  async getNewData(): Promise<NewData[]> {
    const data = await AsyncStorage.getItem('@momentum_new_data');
    return data ? JSON.parse(data) : [];
  },

  async saveNewData(item: NewData): Promise<void> {
    const existing = await this.getNewData();
    existing.push(item);
    await AsyncStorage.setItem('@momentum_new_data', JSON.stringify(existing));
  },
};
```

---

### Modifying AI Prompts

AI system prompts are in `server/routes.ts`:

**For initial micro-step:**
```typescript
// Line ~30 in server/routes.ts
const systemPrompt = `You are a supportive coach...`;
```

**For next-step generation:**
```typescript
// Line ~80 in server/routes.ts
const systemPrompt = `You are a supportive coach helping someone...`;
```

**Guidelines:**
- Keep prompts focused on 2-minute achievable steps
- Maintain supportive, encouraging tone
- Avoid overwhelming suggestions
- Consider stuck state handling

---

### Adding Theme Customization

1. Add new color/spacing to `client/constants/theme.ts`:
```typescript
export const AppColors = {
  // ... existing colors
  newColor: '#ABC123',
};
```

2. Use in components:
```typescript
import { AppColors } from '@/constants/theme';

<View style={{ backgroundColor: AppColors.newColor }} />
```

3. For dynamic theme (light/dark):
```typescript
const { theme } = useTheme();

<View style={{ backgroundColor: theme.background }} />
```

---

### Running Type Checks

Before committing:
```bash
# Check TypeScript errors
npm run check:types

# Check formatting
npm run check:format

# Run linting
npm run lint

# Fix auto-fixable issues
npm run lint:fix
npm run format
```

---

## Important Considerations

### 1. No Authentication
- **All data is local** - do not implement features requiring user accounts without discussion
- AsyncStorage is single-user - no multi-user support
- Privacy-focused architecture

### 2. PostgreSQL is Configured but Unused
- `drizzle.config.ts` exists but schema is empty
- If implementing server-side features:
  - Define schema in `shared/schema.ts`
  - Run `npm run db:push` to sync
  - Update storage layer to use API instead of AsyncStorage

### 3. OpenAI API Key Management
- API key not visible in repository (likely in Replit secrets)
- Ensure key is set in environment before deploying
- Monitor usage/costs - app makes 1-2 API calls per sprint

### 4. Mobile-First Design
- **Always test on mobile simulators/devices**
- Safe area handling is critical (notches, navigation bars)
- Haptic feedback only works on physical devices

### 5. Timer Accuracy
- 2-minute timer is core UX - ensure accuracy
- Handle app backgrounding gracefully
- Consider notification when timer completes (future feature)

### 6. Expo Limitations
- Some native modules require custom development builds
- Web support is available but not primary target
- Check Expo compatibility before adding dependencies

### 7. Performance Considerations
- Reanimated runs on UI thread - keep animations smooth
- Limit AsyncStorage reads/writes (batch when possible)
- Use `React.memo` for expensive components
- Lazy load screens if navigation stack grows

### 8. Error Boundaries
- Wrap new screens in `<ErrorBoundary>`
- Provide fallback UI for errors
- Log errors for debugging (consider error tracking service)

### 9. Platform Differences
- **iOS**: Use SF Pro as fallback font, respect haptics
- **Android**: Use Roboto as fallback, ripple effects on Pressable
- **Web**: Limited animation support, no haptics

### 10. Design Guidelines Reference
See `design_guidelines.md` for:
- Detailed UI specifications
- Screen layouts and safe areas
- Component dimensions
- Animation timing
- Accessibility requirements

---

## Testing Strategy

### Current State
⚠️ **No testing infrastructure is currently implemented.**

### Recommended Setup

**Unit Tests:**
- Framework: Jest + React Native Testing Library
- Target: Utility functions, storage layer, API client
- Files: `*.test.ts`

**Component Tests:**
- Framework: React Native Testing Library
- Target: Individual components (buttons, cards, chat bubbles)
- Files: `*.test.tsx`

**Integration Tests:**
- Framework: Detox or Appium
- Target: Full user flows (task creation → sprint → reflection)
- Focus on critical paths

**Example Test Structure:**
```typescript
// client/lib/__tests__/storage.test.ts
import { storage } from '../storage';

describe('storage', () => {
  it('saves and retrieves tasks', async () => {
    const task = { id: '1', title: 'Test', status: 'pending', createdAt: new Date().toISOString() };
    await storage.saveTask(task);
    const tasks = await storage.getTasks();
    expect(tasks).toContainEqual(task);
  });
});
```

### Testing Priorities
1. **Storage layer** - Data persistence is critical
2. **API client** - Error handling and retries
3. **Timer component** - Accuracy and state management
4. **Navigation flows** - Ensure linear progression works
5. **AI prompt generation** - Mock OpenAI responses

---

## Deployment

### Platform: Replit CloudRun

**Build Process:**
```bash
# Combined build command
npm run expo:static:build && npm run server:build
```

**Output:**
- `static-build/` - Expo compiled assets (web, iOS manifest, Android manifest)
- `server_dist/` - Bundled Express server (ESM format)

**Run Command:**
```bash
npm run server:prod
```

### Environment Setup

**Required Environment Variables:**
- `OPENAI_API_KEY` - OpenAI API authentication
- `DATABASE_URL` - PostgreSQL connection string (if using DB)
- `NODE_ENV=production`

**Replit Specific:**
- `REPLIT_DEV_DOMAIN` - Auto-injected development domain
- Ports 5000 (server) and 8081 (Expo dev) are exposed

### Deployment Checklist

Before deploying:
1. ✅ Run type checks: `npm run check:types`
2. ✅ Run linting: `npm run lint`
3. ✅ Check formatting: `npm run check:format`
4. ✅ Test on iOS simulator
5. ✅ Test on Android emulator
6. ✅ Verify OpenAI API key is set
7. ✅ Test production build locally: `npm run server:prod`
8. ✅ Check Expo manifest serves correctly

### Production Considerations

**Performance:**
- Server bundle uses esbuild for fast cold starts
- Expo static build minifies JavaScript
- Assets are served from Express (consider CDN for scale)

**Monitoring:**
- No built-in error tracking - consider Sentry
- No analytics - consider Expo Analytics or custom solution
- OpenAI API rate limits - implement retry logic (p-retry already included)

**Scaling:**
- Current architecture: Stateless server, local client storage
- If adding database: Ensure connection pooling
- If traffic grows: Consider Redis for API caching

---

## Quick Reference

### File Locations

| Feature | Location |
|---------|----------|
| Screen components | `client/screens/*.tsx` |
| Reusable components | `client/components/*.tsx` |
| Navigation config | `client/navigation/RootStackNavigator.tsx` |
| Theme constants | `client/constants/theme.ts` |
| Storage utilities | `client/lib/storage.ts` |
| API client | `client/lib/query-client.ts` |
| API routes | `server/routes.ts` |
| Server entry | `server/index.ts` |
| Design specs | `design_guidelines.md` |

### Key Commands

```bash
# Development
npm run expo:dev        # Start mobile dev server
npm run server:dev      # Start API dev server

# Code Quality
npm run lint            # Check linting
npm run check:types     # Check TypeScript
npm run format          # Format code

# Production
npm run expo:static:build  # Build Expo app
npm run server:build       # Build server
npm run server:prod        # Run production server
```

### Common Patterns

**Fetch data:**
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['tasks'],
  queryFn: storage.getTasks,
});
```

**Mutate data:**
```typescript
const mutation = useMutation({
  mutationFn: apiClient.generateMicroStep,
  onSuccess: (data) => { /* handle */ },
});
```

**Navigate:**
```typescript
navigation.navigate('ScreenName', { param: 'value' });
```

**Theme usage:**
```typescript
import { AppColors, AppSpacing } from '@/constants/theme';
```

---

## Additional Resources

- **Expo Documentation**: https://docs.expo.dev/
- **React Navigation**: https://reactnavigation.org/
- **React Query**: https://tanstack.com/query/latest
- **Reanimated**: https://docs.swmansion.com/react-native-reanimated/
- **Drizzle ORM**: https://orm.drizzle.team/
- **OpenAI API**: https://platform.openai.com/docs

---

## Contributing Guidelines

When making changes to this codebase:

1. **Read `design_guidelines.md` first** - Understand the UX philosophy
2. **Follow TypeScript strict mode** - No `any` types
3. **Use theme constants** - No hardcoded colors/spacing
4. **Test on mobile** - iOS and Android simulators
5. **Maintain linear navigation** - Stack-only architecture
6. **Keep it simple** - Avoid over-engineering
7. **Update this file** - Keep CLAUDE.md in sync with changes

---

**Last Updated:** 2025-12-28
**Codebase Version:** Based on commit `8bcbb50` (Published your App)
