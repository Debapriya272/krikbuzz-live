# Krikbuzz Live 🏏

**An AI-Powered Real-Time Cricket Match Centre**

Krikbuzz Live is a full-stack cricket match platform that delivers live match updates, real-time scoreboards, fan interaction, match predictions, leaderboards, and AI-powered cricket features.

The application uses WebSocket technology to broadcast ball-by-ball match updates and provides AI-generated cricket commentary, an interactive match assistant, and AI-based chat moderation.

## Key Features

- **User Authentication:** Secure registration and login using JWT and bcrypt.
- **Live Cricket Scoreboard:** Real-time scores, wickets, overs, and match results.
- **Ball-by-Ball Simulation:** Automated cricket match simulation with random outcomes.
- **WebSocket Communication:** Real-time updates, reconnection, and missed-ball replay.
- **Match Predictions:** Users can predict match winners and earn points.
- **Global Leaderboard:** Displays user rankings based on prediction points.
- **Fan Chat:** Real-time messaging between cricket fans.
- **AI Commentary:** Generates cricket commentary using Google's Gemini API.
- **Ask the Match:** Allows users to ask questions about ongoing or completed matches.
- **AI Chat Moderation:** Checks messages before they are published.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- WebSocket (`ws`)

### Authentication & Security
- JSON Web Token (JWT)
- bcryptjs

### Artificial Intelligence
- Google Gemini API
- `@google/genai`

### Development & Testing Tools
- Visual Studio Code
- Postman
- Git
- GitHub
- MongoDB Atlas
- npm

## Project Architecture

The application follows a client-server architecture.

- **Client:** React frontend responsible for displaying match information and handling user interactions.
- **Server:** Node.js and Express backend responsible for API requests, authentication, business logic, and match simulation.
- **Database:** MongoDB stores users, matches, ball-by-ball data, predictions, and chat messages.
- **Real-Time Communication:** WebSocket broadcasts live match updates and chat messages.
- **AI Integration:** Google Gemini powers cricket commentary, match questions, and chat moderation.

### Project Structure

```text
krikbuzz-live/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── events/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── simulator/
│   ├── tests/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Git
- MongoDB Atlas account

### 1. Clone the Repository

```bash
git clone https://github.com/Debapriya272/krikbuzz-live.git
cd krikbuzz-live
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory.

Add the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder values with your own credentials. Never commit your `.env` file to GitHub.

### 4. Start the Backend

From the `server` directory, run:

```bash
npm run dev
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Testing

Krikbuzz Live includes automated integration tests for cricket match simulation and result calculation.

### Run the Test Suite

From the `server` directory, execute:

```bash
npm test
```

### Integration Tests

The automated test suite covers:

1. Match tie scenarios.
2. Successful second-innings run chases.
3. Winning a match with all 10 wickets remaining.
4. All-out match scenarios.
5. Completion of innings after 20 overs.
6. Extra deliveries, including wides and no-balls.

These tests verify match progression, scoring calculations, innings transitions, and match result generation.

## API Documentation

The backend exposes REST API endpoints for authentication, matches, predictions, leaderboard, chat, and AI features.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/profile` | Get user profile |
| POST | `/api/matches` | Create a match |
| PATCH | `/api/matches/:id/start` | Start a match |
| POST | `/api/matches/:id/simulate` | Start ball simulator |
| POST | `/api/matches/:id/stop-simulator` | Stop ball simulator |
| GET | `/api/matches/:id/score` | Get match score |
| POST | `/api/predictions` | Submit a prediction |
| GET | `/api/predictions/my` | Get personal predictions |
| GET | `/api/leaderboard` | Get global leaderboard |
| POST | `/api/chat` | Send a chat message |
| GET | `/api/chat` | Retrieve chat history |
| POST | `/api/ai/commentary` | Generate AI commentary |
| POST | `/api/ask-match` | Ask questions about a match |

### WebSocket

The application uses the following WebSocket endpoint:

```text
ws://localhost:5000/ws
```

It supports:
- `BALL_UPDATE` — broadcasts new ball events.
- `BALL_REPLAY` — sends missed ball events after reconnection.
- `MATCH_COMPLETE` — broadcasts match results.
- `CHAT_MESSAGE` — broadcasts new chat messages.

## Future Improvements

- Integration with live cricket data providers.
- Enhanced player statistics and match analytics.
- Improved match simulation with team-strength-based probabilities.
- Advanced prediction analytics and leaderboard features.
- Improved chat experience with message pagination and rate limiting.
- Deployment and cloud infrastructure optimization.
- Additional automated tests and performance improvements.

## Author

**Debapriya**

GitHub: [Debapriya272](https://github.com/Debapriya272)

## License

This project is developed for educational and portfolio purposes.