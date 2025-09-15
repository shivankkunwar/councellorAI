# Carrier - AI Career Counselor

A modern AI-powered career counseling chat application built with Next.js 15, tRPC, Drizzle ORM, PostgreSQL, and OpenRouter.

## Features

- 🤖 AI-powered career counseling using OpenRouter API
- 💬 Real-time chat interface with message persistence
- 🔐 User authentication with JWT tokens (register/login)
- 👤 Guest mode with anonymous sessions
- 🎨 Beautiful dark theme with glass morphism effects
- 📱 Responsive mobile-first design
- ⚡ Built with modern technologies (Next.js 15.5.3, tRPC, Drizzle)
- 📊 Session management and message history
- 🔄 Anonymous session migration to authenticated accounts

## Tech Stack

- **Frontend**: Next.js 15.5.3, React 19.1.0, TypeScript, Tailwind CSS v4
- **Backend**: tRPC, Drizzle ORM, PostgreSQL
- **AI**: OpenRouter API 
- **Authentication**: JWT tokens with bcryptjs
- **Styling**: Custom dark theme with glass morphism effects
- **State Management**: TanStack React Query + tRPC
- **Analytics**: Vercel Analytics

## Setup Instructions

### 1. Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- OpenRouter API key

### 2. Clone and Install

```bash
git clone <your-repo-url>
cd councellorAI
npm install
```

### 3. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings → Database → Connection string
3. Copy the **URI** (not pooling) connection string
4. Run the database migrations:

```bash
# Generate migrations
npx drizzle-kit generate

# Apply migrations to Supabase
npx drizzle-kit push
```

### 4. Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Database - Get this from Supabase project settings
DATABASE_URL="postgres://postgres:[password]@db.[project-ref].supabase.co:5432/postgres?pgbouncer=true&connection_limit=1&sslmode=require"

# OpenRouter API Key - Get this from https://openrouter.ai/keys
OPENROUTER_API_KEY="sk-or-v1-..."

# JWT Secret - Generate a secure random string for production
JWT_SECRET="your-super-secret-jwt-key-change-in-production"

# Next.js Environment
NEXT_PUBLIC_APP_ENV="development"
```



### 5. Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Build for Production

```bash
npm run build
npm start
```

## Database Schema

The app uses four main tables:

### `users`
- `id`: UUID primary key
- `email`: Text (unique, not null)
- `name`: Text (not null)
- `password_hash`: Text (not null)
- `created_at`, `updated_at`: Timestamps

### `sessions`
- `id`: UUID primary key
- `user_id`: UUID (foreign key to users, cascade delete)
- `token`: Text (unique, not null)
- `expires_at`: Timestamp (not null)
- `created_at`: Timestamp

### `chat_sessions`
- `id`: UUID primary key
- `user_id`: UUID (nullable, foreign key to users, cascade delete)
- `anon_id`: Text (for guest users)
- `title`: Session title
- `created_at`, `updated_at`, `last_message_at`: Timestamps

### `messages`
- `id`: UUID primary key
- `session_id`: UUID (foreign key to chat_sessions, cascade delete)
- `role`: Enum ('user' | 'assistant' | 'system')
- `content`: Text (not null)
- `token_count`: Integer (nullable)
- `created_at`: Timestamp

## API Routes

### tRPC Endpoints

#### Chat Endpoints
- `chat.createSession` - Create new chat session
- `chat.listSessions` - Get user's sessions (authenticated or anonymous)
- `chat.listMessages` - Get messages for a session
- `chat.sendMessage` - Send message and get AI response
- `chat.renameSession` - Rename a session
- `chat.deleteSession` - Delete a session

#### Authentication Endpoints
- `auth.register` - Register a new user account
- `auth.login` - Authenticate user and return token
- `auth.getCurrentUser` - Get current authenticated user info
- `auth.logout` - Revoke user session
- `auth.refreshToken` - Refresh expired token
- `auth.getAnonymousId` - Get current anonymous session ID
- `auth.migrateAnonymousSessions` - Migrate anonymous sessions to authenticated account

### Authentication

- **User Authentication**: JWT-based authentication with secure password hashing
- **Guest Mode**: Anonymous users get an `anon_id` cookie for session persistence
- **Session Management**: Secure token-based sessions with expiration
- **Anonymous Migration**: Convert anonymous sessions to authenticated user accounts

## Deployment

### Vercel + Supabase

1. **Supabase**: Already set up in previous steps
2. **Vercel**:
   - Connect your GitHub repo
   - Add environment variables in Vercel dashboard
   - Deploy automatically on push

### Environment Variables for Vercel

Add these in your Vercel project settings:

```
DATABASE_URL=postgres://...
OPENROUTER_API_KEY=sk-or-v1-...
NEXT_PUBLIC_APP_ENV=production
```

## Development Commands

```bash
# Development (with Turbopack)
npm run dev

# Build (with Turbopack)
npm run build

# Start production server
npm start

# Linting
npm run lint

# Database commands
npm run db:generate    # Generate migrations
npm run db:push        # Push migrations to database
npm run db:studio      # Open Drizzle Studio
```

## Project Structure

```
src/
├── app/                          # Next.js app directory
│   ├── api/
│   │   └── trpc/                 # tRPC API route
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Main page
│   └── providers.tsx             # React Query + tRPC providers
├── components/                   # React components
│   ├── ui/                      # Reusable UI components
│   ├── chat/                    # Chat-specific components
│   ├── auth/                    # Authentication components
│   ├── AppShell.tsx             # Main layout
│   ├── Sidebar.tsx              # Session sidebar
│   ├── TopBar.tsx               # Top navigation
│   ├── UserStatus.tsx           # User status component
│   └── theme-provider.tsx       # Theme provider
├── server/                      # Backend code
│   ├── auth/                    # Authentication logic
│   ├── ai/                      # AI integrations (OpenRouter)
│   ├── db/                      # Database schema & connection
│   └── trpc/                    # tRPC setup & routers
│       ├── context.ts           # tRPC context
│       ├── routers/
│       │   ├── auth.ts          # Authentication endpoints
│       │   ├── chat.ts          # Chat endpoints
│       │   └── index.ts         # Router composition
│       └── trpc.ts              # tRPC initialization
└── lib/                         # Utilities
    ├── auth-context.tsx         # Authentication context
    ├── auth.ts                  # Authentication helpers
    ├── mock-data.ts             # Mock data
    ├── toast-context.tsx        # Toast notifications
    └── utils.ts                 # Helper functions
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for your own applications!

## Support

For issues or questions, please create an issue in the GitHub repository.