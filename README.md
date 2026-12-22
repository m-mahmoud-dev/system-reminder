# Event Reminder System

A full-stack application for managing events, reminders, and notifications built with Next.js 14, TypeScript, and MongoDB.

## Features

### Core Functionality
- **User Authentication** - Register, login, logout, password reset (the reset link is printed in development; sending email is not built yet)
- **Event Management** - Create, read, update, delete events with full metadata
- **Recurring Events** - Support for daily, weekly, monthly, yearly patterns (RFC 5545 RRULE)
- **Flexible Reminders** - Multiple reminders per event (5min, 15min, 30min, 1hr, 1day, custom)
- **Calendar Views** - Month, week, and day views with event display
- **Notifications** - In-app notification center, refreshed every 30 seconds
- **Search & Filter** - Search by title, description, category, date range
- **Dashboard** - Today's events, upcoming events, statistics, quick create
- **Subscription Tiers** - Free/Pro plans with feature limits

### Event Properties
- Title, description
- Start/end date/time with timezone support
- Location, color, category
- Status (upcoming, completed, cancelled)
- Recurrence rule with exceptions
- Multiple reminders with configurable offsets

### Technical Highlights
- **TypeScript** throughout with strict mode
- **Server-side validation** with Zod schemas
- **JWT authentication** with HttpOnly cookies (access + refresh tokens)
- **Middleware protection** for routes and API endpoints
- **Clean architecture** - separation of UI, business logic, database, validation
- **MongoDB + Mongoose** with proper indexing
- **Tailwind CSS + shadcn/ui** for consistent styling
- **React Hook Form** for form handling

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Database | MongoDB + Mongoose |
| Styling | Tailwind CSS 3 + shadcn/ui |
| Forms | React Hook Form + Zod |
| Auth | JWT (jose) + bcryptjs |
| Dates | date-fns + date-fns-tz |
| Recurrence | rrule (RFC 5545) |

## Project Structure

```
event-reminder-system/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── auth/               # Auth pages (login, register, etc.)
│   │   ├── dashboard/          # Protected dashboard pages
│   │   │   ├── calendar/       # Month/week/day views
│   │   │   ├── events/         # Event list, create, detail, edit
│   │   │   ├── notifications/  # Notification center
│   │   │   ├── search/         # Search page
│   │   │   └── settings/       # Profile, notifications, subscription
│   │   └── api/                # API route handlers
│   │       ├── auth/           # Register, login, logout, refresh, password reset
│   │       ├── events/         # Event CRUD + filters
│   │       ├── reminders/      # Reminder CRUD
│   │       ├── notifications/  # Notification management
│   │       ├── categories/     # Category CRUD
│   │       └── subscription/   # Plan limits
│   ├── components/
│   │   ├── ui/                 # shadcn/ui base components
│   │   ├── forms/              # Form components (EventForm, LoginForm, RegisterForm)
│   │   ├── calendar/           # MonthView, WeekView, DayView, CalendarHeader
│   │   ├── dashboard/          # StatsCards, UpcomingEvents, TodayEvents, QuickCreate
│   │   ├── events/             # EventCard, EventList, EventModal, EventFilters
│   │   ├── layout/             # Sidebar, Header
│   │   ├── notifications/      # NotificationBell, NotificationList, NotificationItem
│   │   └── providers/          # ThemeProvider
│   ├── lib/
│   │   ├── auth/               # JWT, session, middleware
│   │   ├── db/                 # Mongoose connection + models
│   │   ├── validation/         # Zod schemas
│   │   ├── utils/              # Date, recurrence, color utilities
│   │   └── constants/          # Plan limits, reminder presets
│   ├── services/               # Business logic (server-side only)
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # TypeScript types
│   └── middleware.ts           # Next.js middleware for auth protection
├── scripts/
│   ├── seed.ts                 # Database seeding
│   ├── reminder-worker.ts      # Background reminder processor
│   └── db-push.ts              # Schema push utility
└── Configuration files
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone and install dependencies**
   ```bash
   cd event-reminder-system
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` with your values:
   ```env
   MONGODB_URI=mongodb://localhost:27017/event-reminder
   JWT_SECRET=your-super-secret-jwt-key-min-32-chars
   JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

3. **Seed database** (requires MongoDB running)
   ```bash
   npm run db:seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

### Demo Account
After seeding, login with:
- **Email:** `demo@example.com`
- **Password:** `demo123456`

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript check |
| `npm run db:seed` | Seed database with demo data |
| `npm run db:push` | Push schema to database |

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns access token |
| POST | `/api/auth/logout` | Logout (clears refresh cookie) |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password with token |
| GET | `/api/auth/me` | Get current user profile |
| PATCH | `/api/auth/me` | Update profile |
| PUT | `/api/auth/me` | Change password |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List events (query: start, end, status, category, search) |
| POST | `/api/events` | Create event |
| GET | `/api/events/:id` | Get single event |
| PATCH | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event |
| POST | `/api/events/:id` | Mark event as completed |
| GET | `/api/events?action=upcoming` | Get upcoming events |
| GET | `/api/events?action=today` | Get today's events |
| GET | `/api/events?action=overdue` | Get overdue events |
| GET | `/api/events?action=stats` | Get event statistics |

### Reminders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reminders` | List reminders |
| POST | `/api/reminders` | Create reminder |
| PATCH | `/api/reminders/:id` | Update reminder |
| DELETE | `/api/reminders/:id` | Delete reminder |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | List notifications |
| PATCH | `/api/notifications/:id` | Mark as read |
| POST | `/api/notifications/read-all` | Mark all as read |
| DELETE | `/api/notifications/:id` | Delete notification |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List user categories |
| POST | `/api/categories` | Create category |
| PATCH | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category |

### Subscription
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subscription` | Get current plan & limits |

## Subscription Plans

| Feature | Free | Pro |
|---------|------|-----|
| Max Events | 50 | Unlimited |
| Reminders/Event | 1 | 10 |
| Recurring Events | 5 | Unlimited |
| Email Notifications | ❌ | ✅ |
| Advanced Calendar | ❌ | ✅ |
| AI Scheduling | ❌ | ✅ (Future) |

## Background Worker

The reminder system uses a background worker to process due reminders:

```bash
# Run once
npm run reminders

# For production, run as a cron job or use a process manager like PM2
```

The worker:
- Runs once per call, so schedule it (for example every minute with cron)
- Finds unsent reminders with `triggerAt <= now`
- Creates in-app notifications
- Marks reminders as sent, or moves them to the next occurrence for repeating events

## Future Extensibility

### AI Scheduling Assistant
The architecture supports adding an AI scheduling assistant:
- New endpoint: `POST /api/ai/schedule`
- Accepts natural language: "Schedule meeting with Ahmed next Tuesday at 3 PM"
- Returns structured event data for user confirmation
- EventService already has `createFromNaturalLanguage()` stub

### Notification Channels
Ready for email/push notifications:
- `NotificationService` uses channel pattern
- Add `EmailChannel`, `PushChannel` implementations
- User preferences stored in `NotificationPreferences`

### Stripe Integration
Subscription service prepared for Stripe:
- `Subscription` model includes Stripe fields
- Webhook handler endpoint: `/api/webhooks/stripe`
- Customer portal and checkout session creation ready

## Security

- **Passwords**: bcrypt with cost factor 12
- **JWT**: HS256 signed, short-lived access (15min) + rotating refresh (7 days)
- **Cookies**: HttpOnly, Secure, SameSite=Strict
- **Validation**: All inputs validated server-side with Zod
- **Authorization**: Every API route checks user ownership
- **Rate limiting**: Ready for Upstash Redis integration
- **CSP**: Strict Content Security Policy headers

## Deployment

1. **Build**
   ```bash
   npm run build
   ```

2. **Environment variables** (production)
   ```env
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=...
   JWT_REFRESH_SECRET=...
   NEXT_PUBLIC_APP_URL=https://yourdomain.com
   NODE_ENV=production
   ```

3. **Start**
   ```bash
   npm run start
   ```

### Docker (optional)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## License

MIT