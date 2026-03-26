import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import fs from "fs";

// Simple JSON DB implementation
const DB_FILE = path.join(process.cwd(), "db.json");
const initDB = () => {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({
      users: [],
      projects: [
        { id: "1", title: "E-commerce Platform", description: "A full-stack online store.", tech: "React, Node, MongoDB", image: "https://picsum.photos/seed/shop/600/400" },
        { id: "2", title: "Social Dashboard", description: "Real-time analytics for social media.", tech: "React, D3.js, Firebase", image: "https://picsum.photos/seed/dash/600/400" }
      ],
      messages: []
    }, null, 2));
  }
};
initDB();

const getDB = () => JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
const saveDB = (data: any) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

const JWT_SECRET = process.env.JWT_SECRET || "aravind_company_secret_key_123";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // --- API Routes ---

  // Auth
  app.post("/api/auth/register", async (req, res) => {
    const { name, email, password } = req.body;
    const db = getDB();
    if (db.users.find((u: any) => u.email === email)) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { 
      id: Date.now().toString(), 
      name, 
      email, 
      password: hashedPassword, 
      role: email === "zuesgod909@gmail.com" ? "admin" : "user" 
    };
    db.users.push(newUser);
    saveDB(db);
    const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET);
    res.json({ token, user: { id: newUser.id, name, email, role: newUser.role } });
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const db = getDB();
    const user = db.users.find((u: any) => u.email === email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  });

  // Middleware for protected routes
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch {
      res.status(401).json({ message: "Invalid token" });
    }
  };

  const isAdmin = (req: any, res: any, next: any) => {
    if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
    next();
  };

  // Projects
  app.get("/api/projects", (req, res) => {
    res.json(getDB().projects);
  });

  app.post("/api/projects", authenticate, isAdmin, (req, res) => {
    const db = getDB();
    const newProject = { ...req.body, id: Date.now().toString() };
    db.projects.push(newProject);
    saveDB(db);
    res.json(newProject);
  });

  app.delete("/api/projects/:id", authenticate, isAdmin, (req, res) => {
    const db = getDB();
    db.projects = db.projects.filter((p: any) => p.id !== req.params.id);
    saveDB(db);
    res.json({ message: "Project deleted" });
  });

  // Messages
  app.post("/api/contact", (req, res) => {
    const db = getDB();
    const newMessage = { ...req.body, id: Date.now().toString(), date: new Date().toISOString() };
    db.messages.push(newMessage);
    saveDB(db);
    res.json({ message: "Message sent successfully" });
  });

  app.get("/api/messages", authenticate, isAdmin, (req, res) => {
    res.json(getDB().messages);
  });

  // Admin: Users
  app.get("/api/admin/users", authenticate, isAdmin, (req, res) => {
    const users = getDB().users.map(({ password, ...u }: any) => u);
    res.json(users);
  });

  // User: Update Profile
  app.put("/api/users/:id", authenticate, async (req, res) => {
    const { id } = req.params;
    const { name, email } = req.body;
    const db = getDB();
    const user = (req as any).user;
    
    // Ensure user is updating their own profile or is admin
    if (user.id !== id && user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const userIndex = db.users.findIndex((u: any) => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if new email is already taken by another user
    if (email !== db.users[userIndex].email) {
      if (db.users.find((u: any) => u.email === email)) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    db.users[userIndex] = { ...db.users[userIndex], name, email };
    saveDB(db);

    const { password, ...updatedUser } = db.users[userIndex];
    res.json(updatedUser);
  });

  // --- Vite Integration ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
