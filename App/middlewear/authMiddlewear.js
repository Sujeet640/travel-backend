const jwt = require("jsonwebtoken")
exports.authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    // console.log("AUTH HEADER =>", authHeader);

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    // console.log("TOKEN RECEIVED =>", token);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // console.log("DECODED TOKEN =>", decoded);

    req.user = {
      id: decoded.id || decoded._id || decoded.userId,
    };
    // console.log("FINAL USER ID =>", req.user.id);

    if (!req.user.id) {
      return res.status(401).json({ success: false, message: "UserId missing" });
    }

    next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};
