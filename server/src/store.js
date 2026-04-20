import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, "data", "db.json");

function createPublicUser(user) {
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

function calculateGlobalStats(users, games) {
  const totals = new Map();

  for (const user of users) {
    totals.set(user.id, {
      id: user.id,
      name: user.name,
      email: user.email,
      totalPoints: 0,
      gamesPlayed: 0,
      wins: 0,
      bestScore: 0
    });
  }

  for (const game of games) {
    for (const player of game.leaderboard) {
      const entry = totals.get(player.userId);

      if (!entry) {
        continue;
      }

      entry.totalPoints += player.score;
      entry.gamesPlayed += 1;
      entry.bestScore = Math.max(entry.bestScore, player.score);

      if (player.rank === 1) {
        entry.wins += 1;
      }
    }
  }

  return Array.from(totals.values())
    .sort((left, right) => {
      if (right.totalPoints !== left.totalPoints) {
        return right.totalPoints - left.totalPoints;
      }

      if (right.wins !== left.wins) {
        return right.wins - left.wins;
      }

      return left.name.localeCompare(right.name);
    })
    .map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));
}

export function createStore() {
  async function readDb() {
    const raw = await fs.readFile(DB_PATH, "utf8");
    return JSON.parse(raw);
  }

  async function writeDb(data) {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
  }

  return {
    async createUser({ name, email, passwordHash }) {
      const db = await readDb();
      const normalizedEmail = email.trim().toLowerCase();

      const existing = db.users.find((user) => user.email === normalizedEmail);

      if (existing) {
        return { error: "An account with this email already exists." };
      }

      const user = {
        id: uuidv4(),
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        createdAt: new Date().toISOString()
      };

      db.users.push(user);
      await writeDb(db);

      return { user: createPublicUser(user) };
    },

    async findUserByEmail(email) {
      const db = await readDb();
      return db.users.find((user) => user.email === email.trim().toLowerCase()) || null;
    },

    async findUserById(id) {
      const db = await readDb();
      const user = db.users.find((entry) => entry.id === id);
      return user ? createPublicUser(user) : null;
    },

    async getGlobalLeaderboard() {
      const db = await readDb();
      return calculateGlobalStats(db.users, db.games);
    },

    async recordCompletedGame({ roomCode, roomName, leaderboard, questionHistory }) {
      const db = await readDb();
      const game = {
        id: uuidv4(),
        roomCode,
        roomName,
        createdAt: new Date().toISOString(),
        leaderboard,
        questionHistory
      };

      db.games.push(game);
      await writeDb(db);

      return game;
    },

    async getDashboardForUser(userId) {
      const leaderboard = await this.getGlobalLeaderboard();
      return leaderboard.find((entry) => entry.id === userId) || null;
    }
  };
}
