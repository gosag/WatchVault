import jwt from "jsonwebtoken";
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    (req).user = decoded;
    console.log("Decoded user:", decoded);
    if(!decoded.userId){
        return res.status(401).json({message:"Unauthorized"})
    }
    next();
  } catch (err) {
    return res.status(500).json({ message: "server error" });
  }
};
export default authMiddleware;
