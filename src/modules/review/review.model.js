import mongoose from "mongoose";
import User from "../user/user.model.js";

const ReviewSchema = new mongoose.Schema(
  {
    swap: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Swap",
      required: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true // fast profile queries
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      required: true,
      maxlength: 500,
      trim: true
    }
  },
  { timestamps: true }
);

// Prevent duplicate reviews per swap per user
ReviewSchema.index({ swap: 1, author: 1 }, { unique: true });

/**
 * --- RATING AGGREGATION ---
 * Recalculate user average rating
 */
ReviewSchema.statics.calculateAverageRating = async function (userId) {
  const stats = await this.aggregate([
    { $match: { recipient: userId } },
    {
      $group: {
        _id: "$recipient",
        totalReviews: { $sum: 1 },
        ratingAverage: { $avg: "$rating" }
      }
    }
  ]);

  try {
    if (stats.length > 0) {
      await User.findByIdAndUpdate(userId, {
        ratingAverage: stats[0].ratingAverage,
        totalReviews: stats[0].totalReviews
      });
    } else {
      await User.findByIdAndUpdate(userId, {
        ratingAverage: 0,
        totalReviews: 0
      });
    }
  } catch (err) {
    console.error("Rating aggregation error:", err);
  }
};

/**
 * --- MONGOOSE HOOKS ---
 */

// After saving review
ReviewSchema.post("save", async function () {
  await this.constructor.calculateAverageRating(this.recipient);
});

/**
 * IMPORTANT:
 * Modern delete operations do NOT trigger "remove".
 * This handles:
 * - findOneAndDelete
 * - findByIdAndDelete
 */
ReviewSchema.post("findOneAndDelete", async function (doc) {
  if (doc) {
    await doc.constructor.calculateAverageRating(doc.recipient);
  }
});

export default mongoose.model("Review", ReviewSchema);