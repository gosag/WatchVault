import User from "../models/User.js";
export const registerUser = async (req, res, next ) => {
  const { username, email, password } = req.body;
  try{
    if(!username || !email || !password){
        return res.status(400).json({ message: "All fields are required" });
    }
    const userExists = await User.findOne({ username });
    if(userExists){
        return res.status(400).json({ message: "Username already exists" });
    }
    const emailExists = await User.findOne({ email });
    if(emailExists){
        return res.status(400).json({ message: "Email already exists" });
    }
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
export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;
  try{
     const user = await User.findOne({ email});
     console.log(`the email is: ${email} & the password is: ${password}`)
     console.log(`the user is: ${user}`)
     console.log("the request has reached the server")
     if(!user){
        return res.status(404).json({ message: "User not found" });
     }
     if(user.password !== password){
        return res.status(401).json({ message: "Invalid password" });
     }
     res.status(200).json({ message: "Login successful" });
  }catch(err){
    next(err);
  }
}