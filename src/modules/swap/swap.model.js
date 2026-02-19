import mongoose from "mongoose";

const SwapSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillOffered: { type: Number, required: true },
  skillWanted: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'declined', 'completed', 'cancelled'], 
    default: 'pending' 
  },
  initialMessage: { type: String, trim: true },
  completedAt: Date
}, { timestamps: true });

// Prevent duplicate pending requests between the same two users for the same skills
SwapSchema.index({ sender: 1, receiver: 1, skillWanted: 1, status: 1 }, { unique: true });

export default mongoose.model('Swap', SwapSchema);