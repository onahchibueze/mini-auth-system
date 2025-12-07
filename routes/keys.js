const express = require("express");
const { v4: uuidv4 } = require("uuid");
const pool = require("../config/db");
const router = express.Router();
require("dotenv").config();

router.post("/create", async (req, res) => {
  const { serviceName } = req.body;
  const apiKey = uuidv4();

  const expiresAt = new Date();
  expiresAt.setDate(
    expiresAt.getDate() + parseInt(process.env.API_KEY_EXPIRATION_DAYS || 30)
  );

  await pool.query(
    "INSERT INTO api_keys (service_name, api_key, expires_at) VALUES ($1, $2, $3)",
    [serviceName, apiKey, expiresAt]
  );

  res.json({ apiKey, expiresAt });
});

module.exports = router;
