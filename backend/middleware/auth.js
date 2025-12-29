import jwt from "jsonwebtoken"

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]

  if (!token) {
    return res.status(401).json({ error: "Access token required" })
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" })
    }

    // Verify tenant isolation: token tenant must match request tenant
    if (user.tenantId !== req.tenantId) {
      return res.status(403).json({ error: "Tenant mismatch" })
    }

    req.user = user
    next()
  })
}

export const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "User not authenticated" })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" })
    }

    next()
  }
}

export const tenantMiddleware = (req, res, next) => {
  // Already set in server.js, just verify it exists
  if (!req.tenantId) {
    return res.status(400).json({ error: "Tenant identification required" })
  }
  next()
}
