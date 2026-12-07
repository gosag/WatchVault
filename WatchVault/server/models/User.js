import {model, Schema} from "mongoose";
const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  geminiUsage:{
    type: Number,
    default: 0,
  }
});

const User = model("User", userSchema);

export default User;