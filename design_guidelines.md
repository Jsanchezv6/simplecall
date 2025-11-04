# Design Guidelines: Simple Video Calling Application

## Design Approach

**Selected Approach:** Design System - Minimal Utility Framework
**Rationale:** This is a function-first application where clarity, performance, and ease of use are paramount. Drawing inspiration from Google Meet and Zoom's streamlined interfaces, focusing on unobtrusive controls that don't distract from the primary content: the video streams themselves.

**Core Principles:**
1. Video-first: Interface elements fade to the background
2. Instant clarity: All controls immediately understandable
3. Zero learning curve: Standard patterns users already know
4. Performance-aware: Minimal DOM elements for optimal video performance

---

## Typography

**Font Family:**
- Primary: `'Inter', system-ui, sans-serif` (via Google Fonts CDN)
- Monospace: `'JetBrains Mono', monospace` for room codes

**Type Scale:**
- Page titles: `text-2xl font-semibold` (24px)
- Section headers: `text-lg font-medium` (18px)
- Body text: `text-base font-normal` (16px)
- Buttons/CTAs: `text-sm font-medium` (14px)
- Room codes: `text-xl font-mono tracking-wider` (20px)
- Helper text: `text-sm` (14px)
- Control labels: `text-xs` (12px)

---

## Layout System

**Spacing Primitives:**
Primary units: `2, 3, 4, 6, 8, 12, 16` (tailwind units)

**Application Structure:**
- Pre-call screens: Centered layouts with `max-w-lg` containers
- Video call screen: Full viewport utilization (w-full h-screen)
- Control bars: Fixed positioning with `p-4` to `p-6` padding
- Card components: `p-6` to `p-8` internal padding
- Element spacing: `gap-4` for related items, `gap-8` for sections

**Grid Systems:**
- Video grid: CSS Grid with auto-fit/auto-fill for participant tiles
- Form layouts: Single column with `space-y-4` between fields
- Control groups: Flexbox with `gap-3` between buttons

---

## Component Library

### A. Navigation & Header
**Pre-Call Header:**
- Simple top bar with app name/logo (left), minimal navigation
- Height: `h-16` with `px-6` horizontal padding
- Centered or left-aligned branding with `text-xl font-semibold`

### B. Core Video Components

**1. Join/Create Room Interface:**
- Centered card layout: `max-w-md mx-auto mt-16`
- Two-section card:
  - Create new room: Large primary button with generated room code display below
  - Join existing room: Input field + join button in horizontal layout
- Input styling: `h-12` height, `px-4` padding, rounded corners
- Room code display: Large, monospace, copyable with icon button
- Spacing between sections: `space-y-6`

**2. Pre-Call Preview:**
- Full-width video preview: `aspect-video` ratio
- Device selection dropdowns below preview: microphone and camera
- Controls positioned below video: `mt-4 space-y-3`
- Join button: Prominent, `h-12` height, full width on mobile

**3. Video Call Grid:**
- Responsive grid: 
  - 1 participant: Full screen
  - 2 participants: Side-by-side (`grid-cols-2`)
  - 3-4 participants: 2x2 grid
  - 5+ participants: Auto-fit with minimum tile size
- Video tiles: `aspect-video` with `rounded-lg` corners
- Name overlays: Bottom-left, `px-3 py-2` padding, semi-transparent backdrop blur
- Speaking indicators: Subtle border animation around active speaker

**4. Local Video (Picture-in-Picture):**
- Small video preview when not grid view: `w-48` width
- Positioned: `absolute bottom-20 right-6`
- Rounded corners: `rounded-lg`
- Drop shadow for visibility: `shadow-xl`

**5. Control Bar:**
- Fixed bottom position: `fixed bottom-0 w-full`
- Centered button group with `max-w-2xl mx-auto`
- Height: `h-20` with appropriate padding
- Controls layout: Flexbox with `gap-4`

**Control Buttons:**
- Size: `h-12 w-12` circular buttons
- Icon size: Standard 24px (use Heroicons)
- States: Clear visual difference for on/off (mic, camera)
- Destructive action (leave/end call): Visually distinct
- Icons: Microphone, camera, screen share, more options, end call

**6. Participant Sidebar (if needed):**
- Right sidebar: `w-64` width
- Slide-in/out animation
- Participant list with avatars/initials
- Connection status indicators (dots: connected, connecting, disconnected)

### C. Form Elements

**Text Inputs:**
- Height: `h-12`
- Padding: `px-4`
- Border radius: `rounded-lg`
- Focus state: Ring with offset

**Buttons:**
- Primary: `h-12` height, `px-6` horizontal padding, `rounded-lg`
- Secondary: Same sizing, outlined variant
- Icon buttons: `h-10 w-10` for controls, `h-12 w-12` for primary video controls
- Font: `text-sm font-medium`

**Dropdowns/Selects:**
- Height: `h-12` matching inputs
- Padding: `px-4`
- Icon indicator on right side

### D. Feedback & Status

**Connection Status:**
- Small badge: Top-right of screen
- States: Connecting, Connected, Reconnecting, Disconnected
- Includes dot indicator + text label
- Size: `px-3 py-1.5 text-xs`

**Toast Notifications:**
- Positioned: `fixed top-4 right-4`
- Width: `max-w-sm`
- Padding: `p-4`
- Auto-dismiss after 3-5 seconds
- Icon + message layout with `gap-3`

**Loading States:**
- Spinner: 24px for inline, 40px for full-screen
- Skeleton screens for video tiles while loading
- Progress indicators for connection establishment

### E. Utility Components

**Room Code Display:**
- Large monospace text: `text-2xl font-mono`
- Copy button adjacent: Icon button with tooltip
- Container: `p-4` with subtle border

**Empty States:**
- Centered icon + text
- Icon: 48px size
- Message: `text-base` with helper text below in `text-sm`
- Spacing: `space-y-4`

---

## Animations

**Minimal Animation Strategy:**
- Control bar: Slide up on enter (200ms ease)
- Sidebar: Slide in/out (250ms ease)
- Button states: No hover animations, instant feedback only
- Participant join/leave: Gentle fade in/out (300ms)
- Speaking indicator: Subtle pulse on active speaker border

**No Animations:**
- Video tiles (performance critical)
- Icon state changes (instant for clarity)
- Page transitions

---

## Accessibility

**Keyboard Navigation:**
- All controls accessible via Tab
- Spacebar for toggle controls (mic/camera)
- Enter for primary actions
- Escape to close modals/sidebars

**Screen Readers:**
- ARIA labels on all icon-only buttons
- Live region announcements for participant join/leave
- Clear focus indicators: 2px offset ring

**Visual Accessibility:**
- Minimum touch target: 44x44px (exceeds with h-12)
- High contrast for all text and controls
- Clear active/inactive states for controls

---

## Responsive Behavior

**Mobile (< 768px):**
- Full-screen video grid
- Control bar: Reduced button count, "more" menu for secondary actions
- Participant sidebar becomes bottom sheet
- Room code input: Full width
- Font sizes: Maintain base sizes for readability

**Tablet (768px - 1024px):**
- 2-column grid maximum
- Full control visibility
- Sidebar available

**Desktop (> 1024px):**
- Optimal grid layout (2x2, 3x3 based on participant count)
- All controls visible
- Sidebar permanently available option

---

## Images

**No Hero Images:** This is a utility application, not a marketing site.

**Avatar Placeholders:**
- Use initials in colored circles when camera is off
- Size matches video tile aspect ratio
- Icon library: Heroicons for all UI icons