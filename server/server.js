require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

const uploadRoutes = require("./routes/uploadRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

const app = express();

// Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", process.env.CLIENT_URL].filter(Boolean),
  }),
);

app.use(express.json());

// Serve uploaded models
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Test API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "3D Product Viewer Backend is running!",
  });
});

// Register API routes
app.use("/api/models", uploadRoutes);
app.use("/api/settings", settingsRoutes);

// Handle upload and other errors
app.use((err, req, res, next) => {
  console.error(err);

  if (err instanceof require("multer").MulterError) {
    return res.status(400).json({
      success: false,
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "File size must be under 50 MB."
          : err.message,
    });
  }

  res.status(400).json({
    success: false,
    message: err.message || "Something went wrong.",
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
