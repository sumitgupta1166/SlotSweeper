import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Event } from "../models/event.model.js";
import mongoose from "mongoose";

// Create event
export const createEvent = asyncHandler(async (req, res) => {
  const payload = req.body;
  payload.owner = req.user._id;
  if (new Date(payload.endTime) <= new Date(payload.startTime)) throw new ApiError(400, "endTime must be after startTime");
  const ev = await Event.create(payload);
  return res.status(201).json(new ApiResponse(201, ev, "Event created"));
});

// Get user's events
export const myEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({ owner: req.user._id }).sort({ startTime: 1 }).lean();
  return res.status(200).json(new ApiResponse(200, events, "My events"));
});

// Update event by id (only owner)
export const updateEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const payload = req.body;
  const ev = await Event.findById(id);
  if (!ev) throw new ApiError(404, "Event not found");
  if (!ev.owner.equals(req.user._id)) throw new ApiError(403, "Not authorized");
  if (payload.startTime && payload.endTime) {
    if (new Date(payload.endTime) <= new Date(payload.startTime)) throw new ApiError(400, "endTime must be after startTime");
  }
  Object.assign(ev, payload);
  await ev.save();
  return res.status(200).json(new ApiResponse(200, ev, "Event updated"));
});

// Delete event (owner)
export const deleteEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const ev = await Event.findById(id);
  if (!ev) throw new ApiError(404, "Event not found");
  if (!ev.owner.equals(req.user._id)) throw new ApiError(403, "Not authorized");
  await ev.deleteOne();
  return res.status(200).json(new ApiResponse(200, null, "Event deleted"));
});

// Get swappable slots (exclude logged-in user's slots)
export const getSwappableSlots = asyncHandler(async (req, res) => {
  const slots = await Event.find({ status: "SWAPPABLE", owner: { $ne: req.user._id } }).populate("owner", "name email").lean();
  return res.status(200).json(new ApiResponse(200, slots, "Swappable slots"));
});
