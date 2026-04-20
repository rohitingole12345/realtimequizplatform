# Deployment Guide

## Recommended Setup

- Frontend: Vercel
- Backend: Render

## Deploy Backend On Render

1. Push this project to GitHub.
2. Create a new Web Service on Render.
3. Set the root directory to `server`.
4. Use these settings:

- Build command: `npm install`
- Start command: `npm start`

5. Add environment variables:

- `PORT=10000`
- `CLIENT_URL=https://your-frontend-domain.vercel.app`
- `JWT_SECRET=your-secure-secret`

## Deploy Frontend On Vercel

1. Import the repository into Vercel.
2. Set the root directory to `client`.
3. Add environment variable:

- `VITE_API_URL=https://your-render-backend.onrender.com`

4. Deploy.

## Important Note

This project currently uses local JSON storage on the backend. On free cloud hosting, file persistence may reset between deployments or restarts.

For a production-grade deployment, move persistence from `db.json` to MongoDB or PostgreSQL.
