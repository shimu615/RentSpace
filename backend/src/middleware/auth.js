import jwt from "jsonwebtoken";
export function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Please sign in first." });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "dev-only-change-me");
    next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please sign in again." });
  }
}
