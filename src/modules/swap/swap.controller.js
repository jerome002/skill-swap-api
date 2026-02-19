import Swap from "./swap.model.js";
import User from "../user/user.model.js";
import { createNotification } from "../notification/notification.service.js"; // Service handles socket + DB

/**
 * @desc    Propose a new skill swap
 * @route   POST /api/swaps
 */
export const createSwapRequest = async (req, res) => {
  try {
    const { receiverId, skillWanted, skillOffered, message } = req.body;
    const senderId = req.user._id;

    if (senderId.toString() === receiverId) {
      return res.status(400).json({ message: "Self-swapping is not permitted." });
    }

    const existing = await Swap.findOne({
      sender: senderId,
      receiver: receiverId,
      status: "pending"
    });

    if (existing) {
      return res.status(400).json({ message: "You already have a pending request." });
    }

    const swap = await Swap.create({
      sender: senderId,
      receiver: receiverId,
      skillWanted,
      skillOffered,
      initialMessage: message
    });

    // Persistent & Real-time Notification
    await createNotification({
      recipient: receiverId,
      sender: senderId,
      type: "NEW_REQUEST",
      content: `${req.user.name} wants to swap skills with you!`,
      relatedId: swap._id
    });

    res.status(201).json(swap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Accept or Decline a swap request
 * @route   PATCH /api/swaps/:swapId
 */
export const updateSwapStatus = async (req, res) => {
  try {
    const { swapId } = req.params;
    const { status } = req.body; 
    
    const swap = await Swap.findById(swapId).populate("receiver", "name");

    if (!swap) return res.status(404).json({ message: "Swap request not found." });

    if (swap.receiver._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized." });
    }

    swap.status = status;
    await swap.save();

    // Map status to notification type
    const notifType = status === "accepted" ? "SWAP_ACCEPTED" : "SWAP_DECLINED";
    const content = status === "accepted" 
      ? `${swap.receiver.name} accepted your swap request! You can now start chatting.` 
      : `${swap.receiver.name} declined the request.`;

    // Persistent & Real-time Notification to Sender
    await createNotification({
      recipient: swap.sender,
      sender: req.user._id,
      type: notifType,
      content: content,
      relatedId: swap._id
    });

    res.json({ message: `Swap successfully ${status}`, swap });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};