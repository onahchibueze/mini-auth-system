const jwt = require("jsonwebtoken");
const pool = require("../config/db");
require("dotenv").config();

async function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader)
    return res.status(401).json({ message: "No authorization header" });

  const [type, token] = authHeader.split(" ");

  if (type === "Bearer") {
    try {
      const user = jwt.verify(token, process.env.JWT_SECRET);
      req.user = user;
      return next();
    } catch (err) {
      return res.status(401).json({ message: "Invalid token" });
    }
  }

  if (type === "Api-Key") {
    const result = await pool.query(
      "SELECT * FROM api_keys WHERE api_key = $1",
      [token]
    );

    if (result.rows.length === 0)
      return res.status(401).json({ message: "Invalid API Key" });

    const keyData = result.rows[0];

    if (new Date() > new Date(keyData.expires_at))
      return res.status(401).json({ message: "API Key expired" });

    req.service = keyData.service_name;
    return next();
  }

  return res.status(401).json({ message: "Unknown auth type" });
}

module.exports = authMiddleware;
