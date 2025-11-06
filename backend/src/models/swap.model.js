import mongoose from "mongoose";

const swapSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // user who created request (offered mySlot)
  responder: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // owner of theirSlot
  mySlot: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  theirSlot: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  status: { type: String, enum: ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED"], default: "PENDING" }
}, { timestamps: true });

export const SwapRequest = mongoose.model("SwapRequest", swapSchema);
