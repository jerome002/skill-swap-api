import mongoose from "mongoose";
import User from "./user.model.js";

const ReviewSchema = new mongoose.Schema({
  swap: { type: mongoose.Schema.Types.ObjectId, ref: 'Swap', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, maxlength: 500 }
}, { timestamps: true });

// Ensure one user can only leave one review per swap
ReviewSchema.index({ swap: 1, author: 1 }, { unique: true });

// --- THE ARCHITECT'S MATH: Recalculate Average ---
ReviewSchema.statics.calculateAverageRating = async function(userId) {
  const stats = await this.aggregate([
    { $match: { recipient: userId } },
    {
      $group: {
        _id: '$recipient',
        nRating: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    }
  ]);

  try {
    if (stats.length > 0) {
      await User.findByIdAndUpdate(userId, {
        ratingAverage: stats[0].avgRating,
        totalReviews: stats[0].nRating
      });
    } else {
      await User.findByIdAndUpdate(userId, {
        ratingAverage: 0,
        totalReviews: 0
      });
    }
  } catch (err) {
    console.error(err);
  }
};

// Call calculateAverageRating after save
ReviewSchema.post('save', function() {
  this.constructor.calculateAverageRating(this.recipient);
});

// Call calculateAverageRating before remove (if a review is deleted)
ReviewSchema.post('remove', function() {
  this.constructor.calculateAverageRating(this.recipient);
});

export default mongoose.model('Review', ReviewSchema);