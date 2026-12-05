import User from "../models/User.js";
export const registerUser = async (req, res, next ) => {
  const { username, email, password } = req.body;
  try{
     const newUser = new User({ username, email, password });
     await newUser.save();
     if(newUser){
        res.status(201).json({ message: "User registered successfully" });
     }else{
        res.status(400).json({ message: "User registration failed" });
     }
  }catch(err){
    next(err);
  }
}