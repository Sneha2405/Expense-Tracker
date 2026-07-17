import jwt from "jsonwebtoken";

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Extract token from Bearer token string
      token = req.headers.authorization.split(" ")[1];

      // Decode JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "default_jwt_secret_key_123");

      // Attach decoded userId to request object
      req.user = {
        id: decoded.id || decoded.userId
      };

      next();
    } catch (error) {
      console.error("Token verification failed:", error.message);
      return res.status(401).json({ success: false, message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized, no token provided" });
  }
};

export default protect;
