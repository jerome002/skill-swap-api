import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
  swapId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Swap', 
    required: true,
    index: true // Optimized for fast lookups
  },
  sender: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  content: { 
    type: String, 
    required: true, 
    trim: true,
    maxlength: 1000 
  },
  read: { 
    type: Boolean, 
    default: false 
  }
}, { timestamps: true });

export default mongoose.model('Message', MessageSchema);