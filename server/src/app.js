import bcrypt from "bcryptjs";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import { CLIENT_URL, JWT_SECRET } from "./config.js";
import { getPublicQuestions } from "./data/questions.js";

function createToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      name: user.name,
      email: user.email
    },
    JWT_SECRET,
    {
      expiresIn: "7d"
    }
  );
}

function createAuthMiddleware(store) {
  return async function authenticate(request, response, next) {
    const authorization = request.headers.authorization || "";
    const [, token] = authorization.split(" ");

    if (!token) {
      response.status(401).json({ message: "Authentication required." });
      return;
    }

    try {
      const payload = jwt.verify(token, JWT_SECRET);
      const user = await store.findUserById(payload.sub);

      if (!user) {
        response.status(401).json({ message: "User account was not found." });
        return;
      }

      request.user = user;
      next();
    } catch {
      response.status(401).json({ message: "Invalid or expired token." });
    }
  };
}

export function createApp({ store, getRooms }) {
  const app = express();
  const requireAuth = createAuthMiddleware(store);

  app.use(
    cors({
      origin: CLIENT_URL
    })
  );
  app.use(express.json());

  app.get("/api/health", (_request, response) => {
    response.json({
      status: "ok",
      message: "Quiz platform backend is running"
    });
  });

  app.get("/api/questions", (_request, response) => {
    response.json({
      items: getPublicQuestions()
    });
  });

  app.post("/api/auth/register", async (request, response) => {
    const { name = "", email = "", password = "" } = request.body || {};

    if (!name.trim() || !email.trim() || password.length < 6) {
      response.status(400).json({
        message: "Name, email, and a password with at least 6 characters are required."
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await store.createUser({
      name,
      email,
      passwordHash
    });

    if (result.error) {
      response.status(409).json({ message: result.error });
      return;
    }

    response.status(201).json({
      token: createToken(result.user),
      user: result.user
    });
  });

  app.post("/api/auth/login", async (request, response) => {
    const { email = "", password = "" } = request.body || {};
    const user = await store.findUserByEmail(email);

    if (!user) {
      response.status(401).json({ message: "Invalid email or password." });
      return;
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      response.status(401).json({ message: "Invalid email or password." });
      return;
    }

    const publicUser = await store.findUserById(user.id);

    response.json({
      token: createToken(publicUser),
      user: publicUser
    });
  });

  app.get("/api/auth/me", requireAuth, async (request, response) => {
    const stats = await store.getDashboardForUser(request.user.id);

    response.json({
      user: request.user,
      stats
    });
  });

  app.get("/api/leaderboard", async (_request, response) => {
    const items = await store.getGlobalLeaderboard();
    response.json({ items });
  });

  app.get("/api/rooms", (_request, response) => {
    response.json({
      items: getRooms()
    });
  });

  return app;
}
