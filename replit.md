# VideoCall Application

## Overview

A peer-to-peer video calling application that enables simple, secure video communications without requiring user registration. The application uses WebRTC for direct peer-to-peer connections and WebSocket signaling to establish connections between participants. Users can create instant video call rooms or join existing ones using room codes.

The application follows a minimalist design philosophy inspired by Google Meet and Zoom, prioritizing clarity, performance, and zero learning curve. It's built as a full-stack TypeScript application with React on the frontend and Express with WebSocket support on the backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for UI components
- Vite as the build tool and development server
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query for server state management
- Shadcn/ui components built on Radix UI primitives for accessible UI components

**Design System:**
- Tailwind CSS for styling with custom configuration
- "New York" style variant from Shadcn/ui
- Custom CSS variables for theming support (light/dark modes)
- Typography using Inter font family for UI and JetBrains Mono for room codes
- Spacing based on Tailwind's default scale with emphasis on units: 2, 3, 4, 6, 8, 12, 16

**Component Organization:**
- Path aliases configured for clean imports (`@/` for client src, `@shared/` for shared code)
- UI components isolated in `client/src/components/ui/`
- Page components in `client/src/pages/` (home, room, not-found)
- Custom hooks in `client/src/hooks/`

**State Management:**
- Local component state with React hooks for WebRTC connection state
- useRef for managing media streams and peer connections
- TanStack Query configured with custom fetch wrapper for API calls
- Toast notifications for user feedback

### Backend Architecture

**Technology Stack:**
- Node.js with Express for HTTP server
- WebSocket (ws library) for real-time signaling
- TypeScript for type safety
- ESM module system

**Server Structure:**
- Single HTTP server instance serving both REST endpoints and WebSocket connections
- WebSocket server mounted at `/ws` path for signaling
- Vite middleware integration in development mode for HMR
- Static file serving in production from `dist/public`

**WebRTC Signaling:**
- Room-based architecture where users join rooms via room IDs
- In-memory room storage using Map data structures
- Signaling messages: join-room, user-joined, user-left, offer, answer, ice-candidate
- Each participant tracked by unique user ID and WebSocket connection

**Session Management:**
- In-memory user storage (MemStorage class implementing IStorage interface)
- Extensible storage interface designed for future database integration
- Session tracking via Express session middleware with PostgreSQL session store (connect-pg-simple)

### Data Storage Solutions

**Current Implementation:**
- In-memory storage for rooms and participants (Map-based)
- In-memory user storage with extensible IStorage interface
- Session data designed for PostgreSQL storage (though not fully implemented)

**Database Schema (Designed but not actively used):**
- Drizzle ORM configured for PostgreSQL
- Schema defined in `shared/schema.ts`
- Database configuration ready with Neon serverless PostgreSQL driver
- Migration support via drizzle-kit

**Rationale:**
The application currently uses in-memory storage for simplicity and to minimize dependencies for a peer-to-peer video calling use case where persistence isn't critical. The architecture is designed to allow easy migration to persistent storage when needed (user accounts, call history, etc.).

### WebRTC Architecture

**Peer Connection Flow:**
1. User creates or joins room via UI
2. Client establishes WebSocket connection to signaling server
3. Client sends join-room message with room ID and user ID
4. Server broadcasts user-joined to other participants
5. Clients exchange SDP offers/answers and ICE candidates via WebSocket
6. Direct peer-to-peer connection established for media streams
7. Audio/video transmitted directly between peers (not through server)

**Media Handling:**
- getUserMedia API for accessing camera and microphone
- Separate video refs for local and remote streams
- Media controls for toggling audio/video
- Connection status tracking (connecting, connected, disconnected, failed)

**Design Decision:**
WebRTC peer-to-peer architecture chosen for:
- Low latency communication
- Reduced server bandwidth costs
- Privacy (media doesn't traverse server)
- Scalability (server only handles signaling, not media)

### External Dependencies

**UI Component Libraries:**
- Radix UI primitives for accessible, unstyled components (dialogs, dropdowns, tooltips, etc.)
- Shadcn/ui as component architecture pattern
- Lucide React for icons
- class-variance-authority and clsx for component variant styling

**Form and Validation:**
- React Hook Form for form state management
- Zod for schema validation
- @hookform/resolvers for integrating Zod with React Hook Form

**Development Tools:**
- Replit-specific plugins for development banner, error overlay, and cartographer
- ESBuild for production server bundling
- TSX for running TypeScript in development
- PostCSS with Tailwind and Autoprefixer

**Database and ORM:**
- Drizzle ORM for type-safe database queries
- @neondatabase/serverless for PostgreSQL connection
- Drizzle-Zod for generating Zod schemas from Drizzle schemas

**Utility Libraries:**
- date-fns for date manipulation
- nanoid for generating unique IDs
- cmdk for command palette functionality
- embla-carousel-react for carousel components

**WebRTC:**
- Native WebRTC APIs (no external library)
- WebSocket (ws) for signaling server
- Browser's RTCPeerConnection API for peer connections