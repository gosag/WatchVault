import express from "express";
import {registerUser} from "../controllers/authController.js";
const AuthRouter = express.Router();
AuthRouter.post("/register",registerUser);
AuthRouter.post("/login", );
export default AuthRouter;