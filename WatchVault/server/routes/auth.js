import express from "express";
import {registerUser} from "../controllers/authController.js";
const AuthRouter = express.Router();
AuthRouter.post("/register",registerUser);
AuthRouter.post("/login", (req, res) => {
  const { username, password } = req.body;
  // Here you would typically check the username and password against your database
  if (username === "admin" && password === "password") {
    res.status(200).json({ message: "Login successful", token: "fake-jwt-token" });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }});