import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";

const signToken = (user) => {
  return jwt.sign({ _id: user._id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "1h" });
};

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, "User with this email already exists");
  const user = await User.create({ name, email, password });
  const token = signToken(user);
  return res.status(201).json(new ApiResponse(201, { user: { _id: user._id, name: user.name, email: user.email }, token }, "User created"));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(401, "Invalid credentials");
  const ok = await user.verifyPassword(password);
  if (!ok) throw new ApiError(401, "Invalid credentials");
  const token = signToken(user);
  return res.status(200).json(new ApiResponse(200, { user: { _id: user._id, name: user.name, email: user.email }, token }, "Logged in"));
});


// LOGOUT
export const logout = asyncHandler(async (req, res) => {
  // Since JWTs are stateless, we simply instruct client to remove the token.
  // Optionally, if you implement refresh tokens or cookies, you could clear them here.
  
  // For cookie-based auth (optional):
  // res.clearCookie("accessToken", { httpOnly: true, sameSite: "lax", secure: true });

  return res.status(200).json(new ApiResponse(200, null, "User logged out successfully"));
});
