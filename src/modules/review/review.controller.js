import Review from "../models/review.model.js";
import Swap from "../models/swap.model.js";

// @desc    Create a Review
export const createReview = async (req, res) => {
  try {
    const { swapId, rating, comment } = req.body;
    
    // 1. Find the swap and verify it exists
    const swap = await Swap.findById(swapId);
    if (!swap) return res.status(404).json({ message: "Swap not found" });

    // 2. SECURITY: Verify the swap is completed
    if (swap.status !== 'completed') {
      return res.status(400).json({ message: "You can only review completed swaps" });
    }

    // 3. SECURITY: Verify the user was part of the swap
    const isSender = swap.sender.toString() === req.user._id.toString();
    const isReceiver = swap.receiver.toString() === req.user._id.toString();
    
    if (!isSender && !isReceiver) {
      return res.status(403).json({ message: "Not authorized to review this swap" });
    }

    // Identify who is receiving the review
    const recipient = isSender ? swap.receiver : swap.sender;

    // 4. Create the review
    const review = await Review.create({
      swap: swapId,
      author: req.user._id,
      recipient,
      rating,
      comment
    });

    res.status(201).json(review);
  } catch (error) {
    // If our unique index (swap + author) is violated
    if (error.code === 11000) {
      return res.status(400).json({ message: "You have already reviewed this swap" });
    }
    res.status(500).json({ message: error.message });
  }
};