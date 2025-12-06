const jwt = require("jsonwebtoken");
const { apiKeys } = require("../models/user");
require("dotenv").config();

function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader)
    return res.status(401).json({ message: "Missing auth header" });

  const [type, token] = authHeader.split(" ");

  if (type === "Bearer") {
    try {
      const user = jwt.verify(token, process.env.JWT_SECRET);
      req.user = user;
      next();
    } catch (err) {
      return res.status(401).json({ message: "Invalid token" });
    }
  } else if (type === "Api-Key") {
    const apiKey = apiKeys.find((k) => k.key === token);
    if (!apiKey) return res.status(401).json({ message: "Invalid API key" });
    if (new Date() > new Date(apiKey.expiresAt))
      return res.status(401).json({ message: "API key expired" });
    req.service = apiKey.serviceName;
    next();
  } else {
    return res.status(401).json({ message: "Unknown auth type" });
  }
}

module.exports = authMiddleware;
