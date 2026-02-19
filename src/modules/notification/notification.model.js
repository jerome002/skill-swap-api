import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema({
  recipient: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true 
  },
  sender: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  type: { 
    type: String, 
    enum: ['NEW_REQUEST', 'SWAP_ACCEPTED', 'SWAP_DECLINED', 'NEW_MESSAGE'],
    required: true 
  },
  content: { type: String, required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId }, // Can be SwapId or MessageId
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Notification', NotificationSchema);