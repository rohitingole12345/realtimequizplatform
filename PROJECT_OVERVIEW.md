# Project Overview

## What This Project Demonstrates

This real-time multiplayer quiz platform demonstrates:

- full-stack React and Node.js development
- JWT-based authentication
- real-time room management with Socket.IO
- synchronized quiz rounds for multiple players
- timer-based scoring and live leaderboard updates
- persistent ranking data for later review

## Suggested Teacher Demo

1. Open the project in VS Code.
2. Show the frontend structure in `client/src`.
3. Show the backend structure in `server/src`.
4. Run both apps locally.
5. Register two users in two browser windows.
6. Create a room in one window and join from the other.
7. Start the quiz and answer a few questions at different speeds.
8. Show the final room leaderboard and then return to the dashboard to show the global leaderboard.

## Key Files To Explain

- `client/src/App.jsx` - app state and live event handling
- `client/src/pages/AuthPage.jsx` - login and register flow
- `client/src/pages/LobbyPage.jsx` - dashboard, room creation, and global leaderboard
- `client/src/pages/RoomPage.jsx` - waiting room before a match starts
- `client/src/pages/QuizPage.jsx` - synchronized live question screen
- `server/src/app.js` - REST API routes
- `server/src/socket/quizServer.js` - real-time game engine and room events
- `server/src/store.js` - local persistence for users and completed games

## Current Persistence Choice

This version uses a local JSON file instead of MongoDB or PostgreSQL so it can be run immediately on any machine in VS Code without separate database setup.

If needed later, the persistence layer in `server/src/store.js` can be replaced with MongoDB or PostgreSQL while keeping most of the frontend and socket logic the same.
