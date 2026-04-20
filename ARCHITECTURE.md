# Architecture

## System Summary

The project is split into two apps:

- `client/`: React frontend for authentication, dashboard, room management, live quiz, and results
- `server/`: Express API plus Socket.IO server for authentication, room coordination, quiz progression, and rankings

## Frontend Flow

1. User registers or logs in.
2. JWT token is stored in local storage.
3. Frontend loads the current user, global leaderboard, and active rooms from REST APIs.
4. Frontend opens a Socket.IO connection using the JWT token.
5. User creates or joins a room.
6. Live quiz events update the room state, questions, summaries, and results.

## Backend Flow

### REST APIs

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/leaderboard`
- `GET /api/questions`
- `GET /api/rooms`
- `GET /api/health`

### Socket Events

- `room:create`
- `room:join`
- `room:leave`
- `room:start`
- `answer:submit`
- `rooms:list`
- `room:state`
- `quiz:question`
- `quiz:questionSummary`
- `quiz:finished`

## Scoring Logic

- Correct answer base points: `100`
- Speed bonus: `remainingSeconds * 5`
- Incorrect answer: `0`

This rewards both correctness and quick response time.

## Persistence

Data is stored in `server/src/data/db.json`.

- `users`: stores registered accounts with hashed passwords
- `games`: stores completed quiz sessions and final leaderboard snapshots

## Why Local JSON Instead of MongoDB

For internship demo purposes, local JSON persistence makes the project easier to run instantly in VS Code without requiring a separate database service.

If needed, the persistence layer can later be migrated to MongoDB or PostgreSQL with minimal changes to the frontend.
