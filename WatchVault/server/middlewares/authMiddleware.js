import jwt from "jsonwebtoken";
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    console.log("Token received:", token);
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    (req).user = decoded;
    console.log("Decoded user:", decoded);
    if(!decoded.userId){
        return res.status(401).json({message:"Unauthorized"})
    }
    next();
  } catch (err) {
    console.error("JWT verification error:", err);
    return res.status(500).json({ message: "server error" });
    
  }
};
export default authMiddleware;
