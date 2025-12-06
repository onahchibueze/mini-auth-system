const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { apiKeys } = require("../models/user");
const router = express.Router();
require("dotenv").config();

router.post("/create", (req, res) => {
  const { serviceName } = req.body;
  const key = uuidv4();
  const expiresAt = new Date();
  expiresAt.setDate(
    expiresAt.getDate() + parseInt(process.env.API_KEY_EXPIRATION_DAYS || 30)
  );

  apiKeys.push({ key, serviceName, expiresAt });
  res.json({ key, expiresAt });
});

module.exports = router;
