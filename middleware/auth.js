const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1]; // "Bearer <token>"
  if (!token) return res.status(401).send({ message: "Access denied. No token provided." });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // დაამატე ყველა საჭირო ველი რომ middleware-ებში გამოვიყენოთ
    req.user = {
      _id: decoded._id,
      email: decoded.email,
      role: decoded.role
    };

    next();
  } catch (ex) {
    res.status(400).send({ message: "Invalid token." });
  }
};

module.exports = auth;
