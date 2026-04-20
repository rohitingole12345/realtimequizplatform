# Real-time Multiplayer Quiz Platform

A full-stack internship project built with React, Express, Socket.IO, and local JSON persistence for demo-friendly setup.

## Features

- user authentication with register and login
- room creation and room-code joining
- live multiplayer quiz flow with synchronized questions
- timer-based scoring with faster correct answers earning more points
- live room leaderboard updates
- completed quiz review and global rankings

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Socket.IO Client
- Backend: Node.js, Express, Socket.IO
- Persistence: local JSON file for users and completed game history

## Project Structure

- `client/` - frontend app
- `server/` - backend API, socket server, and data store

## Run Locally

Open two terminals.

Backend:

```powershell
cd server
npm.cmd install
npm.cmd run dev
```

Frontend:

```powershell
cd client
npm.cmd install
npm.cmd run dev
```

Frontend URL:

- [http://localhost:5173](http://localhost:5173)

Backend URL:

- [http://localhost:5000/api/health](http://localhost:5000/api/health)

## Environment Files

Backend:

```powershell
copy server\.env.example server\.env
```

Frontend:

```powershell
copy client\.env.example client\.env
```

## Useful Commands

From the project root:

```powershell
npm run dev:server
npm run dev:client
npm run build
npm run reset:data
```

## Demo Flow

1. Register two different users.
2. Login as the first user and create a room.
3. Copy the room code.
4. Open another browser window, login as the second user, and join the room.
5. Start the quiz from the host account.
6. Answer questions in both windows to demonstrate live scoring and leaderboard changes.

## Notes

- This version uses local JSON persistence instead of MongoDB/PostgreSQL so it works immediately in VS Code without extra database setup.
- The structure is ready for later migration to MongoDB or PostgreSQL if your teacher asks for database integration.
- Deployment instructions are available in `DEPLOYMENT.md`.
- A short viva/demo explanation guide is available in `PROJECT_OVERVIEW.md`.
