# Krikbuzz Live – System Architecture

## 1. Project Overview

Krikbuzz Live is a real-time cricket match simulation and prediction application. It provides live ball-by-ball score updates, match information, user predictions, leaderboard functionality, chat and AI-powered cricket commentary.

The application follows a client-server architecture consisting of a React frontend, Node.js and Express backend, MongoDB database and WebSocket-based real-time communication.

## 2. Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- JavaScript
- REST APIs
- WebSocket communication

### Database
- MongoDB
- Mongoose

### Additional Integration
- Gemini API for AI-related functionality
- JWT-based authentication

## 3. High-Level Architecture

The application consists of the following main layers:

1. **Presentation Layer:** React frontend responsible for displaying match information, predictions, chat, leaderboard and commentary.
2. **Application Layer:** Express backend responsible for API handling, authentication, match management and business logic.
3. **Simulation Layer:** Responsible for generating cricket deliveries and updating match progression.
4. **Real-Time Communication Layer:** WebSocket communication for live match updates.
5. **Data Layer:** MongoDB database for storing users, matches, balls, predictions and chat messages.
6. **AI Integration Layer:** Gemini service for AI-powered functionality.

## 4. Frontend Architecture

The frontend is developed using React and Vite.

### Main frontend structure

- `App.jsx` – Main application component.
- `main.jsx` – Frontend entry point.
- `App.css` – Application-level styling.
- `index.css` – Global styling.
- `components/` – Reusable application components.

### React Components

| Component | Responsibility |
|---|---|
| AICommentary.jsx | AI-powered cricket commentary |
| AskMatch.jsx | Ask Match functionality |
| Chat.jsx | Chat interface |
| Leaderboard.jsx | Displays leaderboard information |
| Login.jsx | User login interface |
| MyPredictions.jsx | Displays user predictions |
| Prediction.jsx | Prediction functionality |
| Signup.jsx | User registration interface |

## 5. Backend Architecture

The backend is developed using Node.js and Express.js.

### Main backend directories

- `config/` – Application configuration and database connection.
- `controllers/` – Handles application request processing and business logic.
- `events/` – Event-related backend functionality.
- `middleware/` – Authentication and request middleware.
- `models/` – MongoDB data models.
- `routes/` – REST API route definitions.
- `services/` – External service integrations.
- `simulator/` – Cricket match simulation logic.
- `tests/` – Integration and functional tests.
- `utils/` – Shared utility functionality.

### Controllers

The backend includes controllers for:

- Authentication
- Match management
- Score management
- Prediction management
- Leaderboard management
- Chat functionality
- AI functionality
- Ask Match functionality

## 6. Database Architecture

MongoDB is used as the primary database.

The application contains the following Mongoose models:

| Model | Purpose |
|---|---|
| User | Stores user-related information |
| Match | Stores cricket match information |
| Ball | Stores individual delivery information |
| Prediction | Stores user prediction information |
| ChatMessage | Stores chat messages |

These models support match management, live score tracking, user authentication, predictions and communication features.

## 7. Cricket Match Simulation

The simulator is responsible for generating cricket deliveries and updating match progression.

Main simulation files:

- `ballSimulator.js`
- `startSimulator.js`

The simulation handles delivery outcomes and match progression, including runs, extras, wickets, innings and match completion.

Ball records are stored in MongoDB with sequence numbers to support ordered delivery updates and recovery of missed updates.

The application maintains random match outcomes rather than forcing a predetermined winner.

## 8. Real-Time WebSocket Architecture

WebSocket communication is used to deliver live cricket match updates to connected frontend clients.

The WebSocket endpoint is:

`/ws`

The backend sends ball update events using the `BALL_UPDATE` event type.

The frontend receives these events and updates the live scoreboard.

### Sequence Number Handling

Each delivery record contains a sequence number.

Sequence numbers help the application:

- Maintain delivery order.
- Identify the latest received delivery.
- Retrieve missed delivery records.
- Avoid processing duplicate deliveries.
- Support recovery after a WebSocket reconnection.

The application also provides an API to retrieve ball records using a sequence-number-based query.

## 9. Prediction System

The prediction system allows users to participate in cricket match predictions.

It includes:

- Prediction submission.
- Prediction management.
- Prediction scoring.
- User prediction history.
- Leaderboard functionality.

The prediction-related frontend components communicate with backend prediction APIs, while the backend controllers and models manage prediction data and processing.

## 10. AI Integration

The application integrates Gemini through the backend AI service.

Main service file:

`server/services/geminiService.js`

AI-related functionality is exposed through the backend and presented through the frontend AI components.

## 11. Authentication and Security

The application uses JWT-based authentication.

Authentication-related functionality includes:

- User registration.
- User login.
- JWT token handling.
- Authentication middleware.
- Protected API access.

Environment-specific configuration and credentials are maintained separately using environment variables.

The `.env` file is excluded from Git tracking, while `.env.example` provides a template for required configuration variables.

## 12. Testing

The project includes backend integration tests covering important match scenarios and delivery-related edge cases.

Testing includes match integration, chase scenarios, extra deliveries, over completion and tied-match handling.

WebSocket functionality, reconnection and missed-delivery recovery have also been tested.

## 13. Application Data Flow

The general application flow is:

1. The user interacts with the React frontend.
2. The frontend communicates with the backend through REST APIs.
3. The backend processes requests using routes, controllers and models.
4. MongoDB stores and retrieves application data.
5. The cricket simulator generates match deliveries.
6. Ball updates are communicated to connected clients through WebSockets.
7. The frontend updates the live scoreboard.
8. Prediction and AI-related functionality are processed through their respective backend modules.

## 14. Deployment and Configuration

The application uses environment variables for configuration.

Required environment variables are documented in `server/.env.example`.

The frontend and backend can be configured and executed independently using their respective package configurations.

---

**Project:** Krikbuzz Live

**Architecture:** React Client – Express Backend – MongoDB Database – WebSocket Real-Time Communication