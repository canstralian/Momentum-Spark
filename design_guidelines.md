# 2-Minute Launchpad Design Guidelines

## Architecture Decisions

### Authentication
**No authentication required** - This is a local-first, single-user utility app focused on personal task momentum. Data is stored locally using AsyncStorage.

**Profile/Settings Screen:**
- User can set a display name (optional)
- Simple avatar selection (generate 3 minimalist avatar presets matching the app's energizing aesthetic - abstract geometric shapes in coral/teal gradients)
- App preferences:
  - Timer sound toggle (on/off)
  - Haptic feedback toggle (on/off)
  - Theme preference (respect system setting by default)
- Privacy mode toggle (disables any future analytics/cloud sync features)

### Navigation
**Stack-Only Navigation** - The app follows a linear flow optimized for immediate action:

1. **Home Screen** (root)
   - Big "Start something" primary CTA
   - Optional "Continue last" secondary button (appears only if there's a previous task)
   - Bottom navigation: "History" and "Settings" icons

2. **Task Input Screen** (push from Home)
   - Text input for task entry
   - "Generate micro-step" CTA

3. **Sprint Screen** (replace Task Input after micro-step generation)
   - Micro-step display (chat bubble from "AI coach")
   - Timer countdown (auto-starts)
   - Quick action buttons: "I'm stuck" and "Done"

4. **Post-Sprint Screen** (push from Sprint after timer ends)
   - "What do you see now?" reflection prompt
   - Text input for user response
   - AI response with either next micro-step or stuck options

5. **History Screen** (push from Home)
   - List of last 20 tasks
   - Tap to view task details and sprint history

6. **Settings Screen** (push from Home)
   - User profile customization
   - App preferences

### Screen Specifications

#### Home Screen
- **Purpose:** Quick task initiation or continuation
- **Header:** None (full bleed)
- **Layout:**
  - Centered vertical layout with generous top padding (30% of screen height)
  - App title/logo at top (text: "2-Minute Launchpad" in Work Sans Bold, #2D3748)
  - Primary CTA: Large rounded button (60px height) with "Start something" text, coral background (#FF6B6B)
  - Secondary CTA: Medium rounded button (48px height) with "Continue last" text, teal outline (#4ECDC4), only shown if previous task exists
  - Bottom toolbar with icon buttons for History and Settings (32px icons, #2D3748)
- **Safe Area:** Top inset = insets.top + 40px, Bottom inset = insets.bottom + 24px
- **Components:** 2 CTAs, 2 icon buttons, title text

#### Task Input Screen
- **Purpose:** Capture user's task in natural language
- **Header:** Default navigation header with back button, transparent background
- **Layout:**
  - Scrollable content area
  - Prompt text: "What do you need to start?" (Work Sans Regular, 18px, #2D3748)
  - Large text input (multiline, 5 rows, placeholder: "e.g., Finish expenses...")
  - Character guidance: "(Be specific, but don't overthink it)" in subtle gray below input
  - Fixed bottom CTA: "Generate micro-step" button (coral, full width with side margins)
- **Safe Area:** Top inset = headerHeight + 24px, Bottom inset = insets.bottom + 24px
- **Components:** Prompt label, text input (multiline), submit button

#### Sprint Screen
- **Purpose:** Display micro-step and run 2-minute timer
- **Header:** Custom transparent header with only a close button (X icon) on left
- **Layout:**
  - Non-scrollable centered content
  - AI coach bubble: Rounded card (#FFFFFF with subtle shadow) containing micro-step text (Inter Regular, 16px, #2D3748)
  - Timer display: Massive centered countdown (Work Sans Bold, 72px, #FFA07A) with "minutes:seconds" format
  - Progress ring: Circular progress indicator around timer (teal stroke, #4ECDC4)
  - Action buttons row at bottom: "I'm stuck" (teal outline) and "Done" (coral fill), equal width
- **Safe Area:** Top inset = headerHeight + 32px, Bottom inset = insets.bottom + 24px
- **Visual States:**
  - Timer running: Salmon color (#FFA07A)
  - Timer complete: Flash to success green (#51CF66) with haptic pulse
  - "Done" pressed early: Transition to success state
  - "I'm stuck" pressed: Immediately show stuck options overlay
- **Components:** Chat bubble card, circular timer with progress ring, 2 CTAs

#### Post-Sprint Screen
- **Purpose:** Capture user reflection and provide next step
- **Header:** Default navigation header, transparent background, no back button (must complete flow)
- **Layout:**
  - Scrollable content
  - Reflection prompt in chat bubble: "What do you see now?" (AI coach bubble style)
  - Text input (multiline, 3 rows, placeholder: "Blank page, feeling overwhelmed...")
  - Submit button: "Tell me" (coral)
  - After submission: AI response appears in new chat bubble with either:
    - Next micro-step + "Start next 2 minutes" CTA
    - OR stuck options: "Clarify" / "Reduce scope" / "Ask for help" / "Exit gracefully" (4 small buttons in 2x2 grid)
- **Safe Area:** Top inset = headerHeight + 24px, Bottom inset = insets.bottom + 24px
- **Components:** Chat bubbles, text input, submit button, conditional CTAs

#### History Screen
- **Purpose:** View past tasks and sprint outcomes
- **Header:** Default navigation header with "History" title, back button
- **Layout:**
  - Scrollable list (FlatList)
  - Each task card shows:
    - Task title (Work Sans Medium, 16px, #2D3748)
    - Sprint count and success rate (Inter Regular, 13px, gray)
    - Last attempted timestamp
    - Status badge: "Completed" (green), "In Progress" (teal), "Abandoned" (gray)
  - Empty state: Centered message "No tasks yet. Let's start something!" with ghost button to navigate to Task Input
- **Safe Area:** Top inset = 16px (default header), Bottom inset = insets.bottom + 16px
- **Components:** List with custom cards, empty state

#### Settings Screen
- **Purpose:** User customization and app preferences
- **Header:** Default navigation header with "Settings" title, back button
- **Layout:**
  - Scrollable form with section groups:
    - Profile section: Avatar picker (horizontal scroll of 3 options), name text input
    - Preferences section: Toggle switches for timer sound, haptic feedback
    - Privacy section: Toggle for privacy mode
    - About section: App version, terms/privacy links (placeholder URLs)
- **Safe Area:** Top inset = 16px, Bottom inset = insets.bottom + 24px
- **Components:** Avatar picker, text input, toggle switches, section headers, links

## Design System

### Color Palette
- **Primary (Coral):** #FF6B6B - Used for primary CTAs, active states, encouraging actions
- **Secondary (Teal):** #4ECDC4 - Used for secondary buttons, progress indicators, calm accents
- **Background:** #FFFEF9 - Warm white for screen backgrounds
- **Text Primary:** #2D3748 - Soft black for main text
- **Timer:** #FFA07A - Light salmon for timer countdown
- **Success:** #51CF66 - Fresh green for completion states
- **Card Background:** #FFFFFF - Pure white for chat bubbles and cards
- **Text Secondary:** #718096 - Medium gray for helper text
- **Border/Divider:** #E2E8F0 - Light gray for subtle separators

### Typography
- **Font Families:** 
  - Headers/Titles: Work Sans (Bold, Semibold)
  - Body/UI: Inter (Regular, Medium)
- **Scale:**
  - Title: Work Sans Bold, 28px
  - Timer: Work Sans Bold, 72px
  - Chat bubble text: Inter Regular, 16px
  - Button text: Inter Medium, 16px
  - Helper text: Inter Regular, 13px
  - Small labels: Inter Regular, 11px

### Layout Patterns
- **Spacing Scale:** 8px base unit (xs=4, s=8, m=16, l=24, xl=32, xxl=40)
- **Chat Bubbles:** 
  - Rounded corners: 20px
  - Padding: 16px vertical, 20px horizontal
  - Shadow: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2
  - Max width: 90% of screen width
- **CTAs:**
  - Border radius: 12px for primary, 10px for secondary
  - Height: 56px for primary, 48px for secondary, 40px for tertiary
  - Horizontal padding: 24px
  - Minimum touch target: 44x44px (Apple HIG)
- **Cards (History items):**
  - Border radius: 12px
  - Padding: 16px
  - Margin between cards: 12px
  - Shadow: Same as chat bubbles

### Interaction Design
- **Button States:**
  - Default: Full color (coral or teal)
  - Pressed: 90% opacity (visual feedback)
  - Disabled: 40% opacity
- **Timer States:**
  - Active: Pulsing subtle glow around numbers
  - Completion: Quick scale animation (1.0 → 1.15 → 1.0) + color change to success green
- **Chat Bubble Animation:**
  - Appear with slide-up + fade-in (200ms, ease-out)
  - Start from 20px below final position
- **Stuck Options:**
  - Appear as bottom sheet overlay with frosted background
  - Sheet slides up from bottom (300ms, ease-out)
  - Options displayed as 4 cards in 2x2 grid with tap animation

### Accessibility
- **Minimum Touch Targets:** 44x44pt per Apple HIG
- **Color Contrast:** All text meets WCAG AA (4.5:1 for normal text, 3:1 for large text)
- **Dynamic Type:** Support iOS dynamic type scaling for all text (exclude timer display)
- **VoiceOver:** Label all interactive elements with descriptive accessibility labels
- **Haptics:** Use impact feedback (medium) for button presses, notification feedback (success) for timer completion
- **Reduced Motion:** Disable chat bubble animations if user has reduced motion enabled

### Visual Assets
**Required Generated Assets:**
1. **3 User Avatar Presets:**
   - Abstract geometric compositions using app colors
   - Style: Minimalist, energizing, non-distracting
   - Example concepts: Stacked circles in coral/teal gradient, geometric sun burst, flowing wave pattern
   - Size: 128x128px, circular mask

**Icon Usage:**
- Use Feather icons from @expo/vector-icons for all UI icons
- Common icons: chevron-left (back), x (close), clock (timer), check (done), alert-circle (stuck), list (history), settings (preferences)
- Icon size: 24px for navigation, 20px for buttons, 16px for inline

### Platform Considerations
- **iOS Specifics:**
  - Respect safe area insets for notched devices
  - Use SF Pro for system font fallback if Inter/Work Sans unavailable
  - Implement native keyboard avoiding behavior
  - Use haptic feedback via Expo Haptics
- **Android Specifics:**
  - Respect system navigation bars
  - Use Roboto for system font fallback
  - Implement ripple effect on touchables (built into React Native Pressable)