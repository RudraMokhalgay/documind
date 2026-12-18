const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const uploadRoute = require("./routes/upload");
const chatRoute = require("./routes/chat");

// Connect routes
app.use("/api/upload", uploadRoute);
app.use("/api/chat", chatRoute);

app.listen(4000, () => {
    console.log("Server running on port 4000");
});