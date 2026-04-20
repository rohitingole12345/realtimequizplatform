# Internship Project Report Template

## Title

Real-time Multiplayer Quiz Platform

## Objective

The objective of this project is to build a real-time web application where multiple users can join quiz sessions, answer questions simultaneously, and compete through live scoring and leaderboard updates.

## Technologies Used

- React.js
- Tailwind CSS
- Node.js
- Express.js
- Socket.IO
- JWT Authentication
- Local JSON persistence

## Key Features Implemented

- User registration and login
- Room creation and room joining with room code
- Real-time multiplayer question synchronization
- Countdown timer for each question
- Score calculation based on correctness and speed
- Live leaderboard updates
- Final results screen
- Global ranking dashboard

## Project Architecture

The frontend is built with React and communicates with the backend through REST APIs and Socket.IO. The backend handles authentication, room management, quiz progression, and leaderboard persistence.

## Challenges Faced

- Synchronizing quiz questions for multiple players
- Managing room state consistently
- Handling live score updates without page refresh
- Keeping the demo simple without adding heavy database setup

## Outcome

The final system allows users to log in, join multiplayer quiz rooms, answer questions live, and see rankings update in real time. The project demonstrates full-stack development, real-time communication, and responsive UI design.
