import jwt from "jsonwebtoken";

export default function (req, res, next) {
  // const token = req.header("x-auth-token"); 'got changed from axios.js'
  //tis new line extracts the token "Bearer [token]"
  const authHeader = req.header("Authorization");
  const token = authHeader?authHeader.replace("Bearer ", "") : null; // null added by creating authHeader check
  if (!token)
    return res.status(401).json({ msg: "No token, authorization denied" });

  try {
    // for more security when live, i will change secret-key to
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ msg: "Invalid token" });
  }
}