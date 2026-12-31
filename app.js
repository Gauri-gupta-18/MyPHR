const express = require("express");
const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const cors = require("cors");

dotenv.config({ path: path.join(__dirname, "config.env") });

const { connectDB, getDbMode } = require("./config/db");
const { seedIfEmpty } = require("./config/seed");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const registerRoute = require("./routes/registerRoute");
const doctorRoute = require("./routes/doctorRoute");
const patientRoutes = require("./routes/patientRoutes");
const adminRoutes = require("./routes/adminRoutes");
const logoutRoute = require("./routes/logoutRoute");

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173,http://localhost:5000")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || origin.startsWith("http://localhost:")) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "MyPHR API",
    version: "2.0.0",
    dbMode: getDbMode(),
    timestamp: new Date().toISOString(),
  });
});

// Mount application routes
app.use(authRoutes);
app.use(registerRoute);
app.use(doctorRoute);
app.use(patientRoutes);
app.use(adminRoutes);
app.use(logoutRoute);

// Serve built React frontend if available (works in both production and single-server demo mode)
const clientBuildPath = path.join(__dirname, "client", "build");
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.get("*", (req, res, next) => {
    if (req.originalUrl.startsWith("/api/")) {
      return next();
    }
    res.sendFile(path.join(clientBuildPath, "index.html"));
  });
}

// 404 & Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

const port = process.env.PORT || 5000;

async function startServer() {
  try {
    const dbInfo = await connectDB();
    await seedIfEmpty();
    app.listen(port, () => {
      console.log(`MyPHR server listening on http://localhost:${port} [DB mode: ${dbInfo.mode}]`);
    });
  } catch (err) {
    console.error("Failed to start MyPHR server:", err);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
