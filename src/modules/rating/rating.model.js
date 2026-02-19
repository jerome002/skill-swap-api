import mongoose from "mongoose";

const RatingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  score: { type: Number, min: 1, max: 5 }
});

export default mongoose.model("Rating", RatingSchema);
