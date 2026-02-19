import Message from "./chat.model.js";
import Swap from "../swap/swap.model.js";

export const getChatHistory = async (req, res) => {
  try {
    const { swapId } = req.params;

    // SECURITY: Verify the user is part of this swap
    const swap = await Swap.findById(swapId);
    if (!swap || (swap.sender.toString() !== req.user._id.toString() && 
                  swap.receiver.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: "Access denied" });
    }

    const messages = await Message.find({ swapId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};