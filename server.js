const express = require("express");
const authRoutes = require("./routes/auth");
const keyRoutes = require("./routes/keys");
const authMiddleware = require("./middleware/auth");
require("dotenv").config();

const app = express();
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/keys", keyRoutes);

// Protected route
app.get("/protected", authMiddleware, (req, res) => {
  if (req.user) {
    res.json({ message: `Hello ${req.user.username}` });
  } else if (req.service) {
    res.json({ message: ` service: ${req.service}` });
  }
});

app.listen(process.env.PORT || 5000, () => console.log("Server running..."));
