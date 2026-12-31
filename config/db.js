const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

let dbMode = "uninitialized"; // "mongodb" | "local"
const LOCAL_DB_PATH = path.join(__dirname, "..", "data", "local-db.json");

function ensureLocalDbDir() {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function connectDB() {
  const dbURI = (process.env.DATABASE || "").trim();

  if (dbURI) {
    try {
      mongoose.set("strictQuery", false);
      await mongoose.connect(dbURI, {
        serverSelectionTimeoutMS: 5000,
      });
      dbMode = "mongodb";
      console.log("Connected to MongoDB database successfully.");
      return { mode: "mongodb" };
    } catch (err) {
      console.warn(
        `MongoDB connection failed (${err.message}). Falling back to persistent local JSON store.`
      );
    }
  } else {
    console.log(
      "No DATABASE URI configured in config.env. Using persistent local JSON store (./data/local-db.json)."
    );
  }

  ensureLocalDbDir();
  dbMode = "local";
  return { mode: "local", path: LOCAL_DB_PATH };
}

function getDbMode() {
  return dbMode;
}

function getLocalDbPath() {
  return LOCAL_DB_PATH;
}

module.exports = { connectDB, getDbMode, getLocalDbPath };
