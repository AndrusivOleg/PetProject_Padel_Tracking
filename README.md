# 🎾 Padel Tracker

A full-stack web application for tracking padel games, player statistics, and team rankings with real-time updates via WebSocket.

## ✨ Features

- **📅 Game Scheduling**: Schedule games with date, time, location, and player assignments
- **👥 Team Management**: Assign players to Team A or Team B
- **🏆 Score Tracking**: Record game results and automatically calculate points
- **📊 Leaderboard**: Real-time rankings based on wins and points
- **📈 Player Profiles**: Detailed stats and progress charts for each player
- **📧 Email Invites**: Automatic calendar invites (.ics) sent to players
- **⚡ Real-time Updates**: WebSocket integration for instant updates across devices
- **📱 Mobile-First**: Responsive design optimized for mobile devices

## 🎯 Points System

- Winners get **1 point** each
- Players who were absent and return to win get **2 points** (comeback bonus)
- Losers get **0 points**

## 🛠 Tech Stack

### Backend
- Node.js + Express
- Socket.io (WebSocket)
- PostgreSQL (Database)
- Nodemailer (Email service)

### Frontend
- React 18
- Tailwind CSS
- Recharts (Progress charts)
- Socket.io Client

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- PostgreSQL database

### 1. Clone & Install

```bash
# Clone the repository
git clone <your-repo-url>
cd padel-tracker

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your configuration:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/padel_tracker
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# For Gmail (create app password at https://myaccount.google.com/apppasswords)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### 3. Configure Frontend

```bash
cd ../frontend
cp .env.example .env
```

Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000
```

### 4. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm start
```

Open http://localhost:3000 in your browser!

## 🌐 Deployment (Free Hosting)

### Option 1: Railway (Recommended)

**Backend Deployment:**

1. Create account at [railway.app](https://railway.app)
2. Create new project → Deploy from GitHub repo
3. Add PostgreSQL database service
4. Set environment variables:
   - `DATABASE_URL` (auto-set by Railway)
   - `FRONTEND_URL` = your Vercel URL (add after deploying frontend)
   - `EMAIL_USER` and `EMAIL_PASSWORD`
5. Deploy!

**Frontend Deployment:**

1. Create account at [vercel.com](https://vercel.com)
2. Import project from GitHub
3. Set framework preset to "Create React App"
4. Add environment variable:
   - `REACT_APP_API_URL` = your Railway backend URL
5. Deploy!

### Option 2: Render.com

**Backend:**
1. Create new Web Service from GitHub
2. Add PostgreSQL database
3. Set environment variables
4. Deploy

**Frontend:**
1. Create new Static Site
2. Build command: `cd frontend && npm install && npm run build`
3. Publish directory: `frontend/build`
4. Add environment variable
5. Deploy

## 📖 API Documentation

### Players

- `GET /api/players` - Get all players
- `POST /api/players` - Create player
- `PUT /api/players/:id` - Update player
- `DELETE /api/players/:id` - Delete player
- `GET /api/players/:id/stats` - Get player stats and history

### Games

- `GET /api/games` - Get all games
- `POST /api/games` - Create game (sends email invites)
- `PUT /api/games/:id` - Update game details
- `PUT /api/games/:id/result` - Update game result
- `DELETE /api/games/:id` - Delete game

### Leaderboard

- `GET /api/leaderboard` - Get current rankings

### WebSocket Events

**Emitted by server:**
- `player_created` - New player added
- `player_updated` - Player info changed
- `player_deleted` - Player removed
- `game_created` - New game scheduled
- `game_updated` - Game modified or result added
- `game_deleted` - Game removed

## 📧 Email Setup

### Gmail Setup (Free)

1. Enable 2-Factor Authentication on your Google account
2. Generate App Password:
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and device
   - Copy the generated password
3. Use in `.env`:
   ```
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-16-char-app-password
   ```

### Alternative Email Services

The app supports any SMTP service. In `backend/emailService.js`, change:

```javascript
const transporter = nodemailer.createTransport({
  host: 'smtp.example.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});
```

## 🗄 Database Schema

```sql
players (
  id UUID PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(255),
  avatar_url TEXT,
  created_at TIMESTAMP
)

games (
  id UUID PRIMARY KEY,
  scheduled_date TIMESTAMP,
  location VARCHAR(255),
  status VARCHAR(20),
  team_a_score INTEGER,
  team_b_score INTEGER,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

game_players (
  id UUID PRIMARY KEY,
  game_id UUID (FK),
  player_id UUID (FK),
  team VARCHAR(1) (A or B),
  points_earned INTEGER
)
```

## 🤝 Contributing

Feel free to submit issues and pull requests!

## 📝 License

MIT

## 🎉 Credits

Built with love for the padel community! 🎾

---

**Need help?** Open an issue or contact the development team.
