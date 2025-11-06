import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Event } from "../models/event.model.js";
import { SwapRequest } from "../models/swap.model.js";

/**
 * POST /api/swap-request
 * body: { mySlotId, theirSlotId }
 * - verify both slots exist and are SWAPPABLE
 * - mySlot.owner must be requester
 * - theirSlot.owner must NOT be requester
 * - create SwapRequest (PENDING) and mark both slots SWAP_PENDING
 */
export const createSwapRequest = asyncHandler(async (req, res) => {
  const { mySlotId, theirSlotId } = req.body;
  const requesterId = req.user._id;

  if (mySlotId === theirSlotId) throw new ApiError(400, "Cannot swap same slot");

  // Start transaction session
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    // load slots FOR UPDATE (with session)
    const mySlot = await Event.findById(mySlotId).session(session);
    const theirSlot = await Event.findById(theirSlotId).session(session);

    if (!mySlot || !theirSlot) throw new ApiError(404, "One or both slots not found");

    if (!mySlot.owner.equals(requesterId)) throw new ApiError(403, "You must own mySlot");
    if (theirSlot.owner.equals(requesterId)) throw new ApiError(400, "theirSlot must belong to another user");

    if (mySlot.status !== "SWAPPABLE" || theirSlot.status !== "SWAPPABLE") throw new ApiError(400, "Both slots must be SWAPPABLE");

    // Create swap request
    const swap = await SwapRequest.create([{
      requester: requesterId,
      responder: theirSlot.owner,
      mySlot: mySlot._id,
      theirSlot: theirSlot._id,
      status: "PENDING"
    }], { session });

    // Update both slots to SWAP_PENDING
    mySlot.status = "SWAP_PENDING";
    theirSlot.status = "SWAP_PENDING";
    await mySlot.save({ session });
    await theirSlot.save({ session });

    await session.commitTransaction();
    session.endSession();

    // populate returned swap
    const populated = await SwapRequest.findById(swap[0]._id).populate("requester responder mySlot theirSlot", "name email title startTime endTime status");

    return res.status(201).json(new ApiResponse(201, populated, "Swap request created"));
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
});

/**
 * POST /api/swap-response/:requestId
 * body: { accepted: boolean }
 * Only responder (owner of theirSlot) can accept/reject.
 * - If rejected: mark REJECTED, set both slots to SWAPPABLE
 * - If accepted: perform atomic owner swap and set both slots status to BUSY, mark ACCEPTED
 */
export const respondSwapRequest = asyncHandler(async (req, res) => {
  const { requestId } = req.params;
  const { accepted } = req.body;
  const userId = req.user._id;

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const swap = await SwapRequest.findById(requestId).session(session);
    if (!swap) throw new ApiError(404, "Swap request not found");
    if (!swap.responder.equals(userId)) throw new ApiError(403, "Not authorized to respond to this request");
    if (swap.status !== "PENDING") throw new ApiError(400, "Swap request is not pending");

    const mySlot = await Event.findById(swap.mySlot).session(session);
    const theirSlot = await Event.findById(swap.theirSlot).session(session);
    if (!mySlot || !theirSlot) throw new ApiError(404, "Slots not found");

    if (accepted === false) {
      // reject
      swap.status = "REJECTED";
      await swap.save({ session });

      mySlot.status = "SWAPPABLE";
      theirSlot.status = "SWAPPABLE";
      await mySlot.save({ session });
      await theirSlot.save({ session });

      await session.commitTransaction();
      session.endSession();

      const populated = await SwapRequest.findById(swap._id).populate("requester responder mySlot theirSlot", "name email title startTime endTime status");
      return res.status(200).json(new ApiResponse(200, populated, "Swap request rejected"));
    } else {
      // accept: swap owners
      // Double-check statuses still SWAP_PENDING (they were set earlier)
      if (mySlot.status !== "SWAP_PENDING" || theirSlot.status !== "SWAP_PENDING") {
        throw new ApiError(400, "Both slots must be in SWAP_PENDING state to accept");
      }

      const requesterId = swap.requester;
      const responderId = swap.responder;

      // Swap owners
      const mySlotOwnerBefore = mySlot.owner;
      const theirSlotOwnerBefore = theirSlot.owner;

      mySlot.owner = theirSlotOwnerBefore;
      theirSlot.owner = mySlotOwnerBefore;

      mySlot.status = "BUSY";
      theirSlot.status = "BUSY";

      await mySlot.save({ session });
      await theirSlot.save({ session });

      swap.status = "ACCEPTED";
      await swap.save({ session });

      await session.commitTransaction();
      session.endSession();

      const populated = await SwapRequest.findById(swap._id).populate("requester responder mySlot theirSlot", "name email title startTime endTime status");
      return res.status(200).json(new ApiResponse(200, populated, "Swap accepted and slots exchanged"));
    }
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
});

// Additional endpoints: view incoming/outgoing swap requests for user
export const incomingRequests = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const requests = await SwapRequest.find({ responder: userId }).populate("requester responder mySlot theirSlot", "name email title startTime endTime status").sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, requests, "Incoming requests"));
});

export const outgoingRequests = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const requests = await SwapRequest.find({ requester: userId }).populate("requester responder mySlot theirSlot", "name email title startTime endTime status").sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, requests, "Outgoing requests"));
});
