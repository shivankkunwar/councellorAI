# Career Counselor Chat App

A modern AI-powered career counseling chat application built with Next.js, tRPC, Drizzle ORM, Supabase, and OpenRouter.

## Features

- 🤖 AI-powered career counseling using OpenRouter API
- 💬 Real-time chat interface with message persistence
- 🔐 Guest authentication with secure cookies
- 🎨 Beautiful dark theme with glass morphism effects
- 📱 Responsive mobile-first design
- ⚡ Built with modern technologies (Next.js 15, tRPC, Drizzle)

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: tRPC, Drizzle ORM, Supabase PostgreSQL
- **AI**: OpenRouter API with GPT-4o-mini
- **Styling**: Custom design system with glass morphism
- **State Management**: TanStack Query + tRPC

## Setup Instructions

### 1. Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- OpenRouter API key

### 2. Clone and Install

```bash
git clone <your-repo-url>
cd career-counselor-chat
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

**Security Note**: Generate a secure JWT secret for production:
```bash
# Generate a secure random string
openssl rand -base64 32
```

### 5. Development

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### 6. Build for Production

```bash
npm run build
npm start
```

## Database Schema

The app uses two main tables:

### `chat_sessions`
- `id`: UUID primary key
- `user_id`: UUID (nullable, for future auth)
- `anon_id`: Text (for guest users)
- `title`: Session title
- `created_at`, `updated_at`, `last_message_at`: Timestamps

### `messages`
- `id`: UUID primary key
- `session_id`: Foreign key to chat_sessions
- `role`: 'user' | 'assistant' | 'system'
- `content`: Message text
- `token_count`: Optional token usage tracking
- `created_at`: Timestamp

## API Routes

### tRPC Endpoints

- `chat.createSession` - Create new chat session
- `chat.listSessions` - Get user's sessions
- `chat.listMessages` - Get messages for a session
- `chat.sendMessage` - Send message and get AI response
- `chat.renameSession` - Rename a session
- `chat.deleteSession` - Delete a session

### Authentication

- Guest users get an `anon_id` cookie for session persistence
- All data is scoped by `anon_id` for privacy
- Future: Supabase Auth integration for registered users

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
# Development
npm run dev

# Build
npm run build

# Start production server
npm start

# Database migrations
npx drizzle-kit generate
npx drizzle-kit push
```

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/trpc/          # tRPC API route
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Main page
│   └── providers.tsx      # React Query + tRPC providers
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── chat/             # Chat-specific components
│   ├── AppShell.tsx      # Main layout
│   ├── Sidebar.tsx       # Session sidebar
│   └── TopBar.tsx        # Top navigation
├── server/               # Backend code
│   ├── auth/             # Authentication
│   ├── ai/               # AI integrations
│   ├── db/               # Database schema & connection
│   └── trpc/             # tRPC setup & routers
└── lib/                  # Utilities
    ├── toast-context.tsx # Toast notifications
    └── utils.ts          # Helper functions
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