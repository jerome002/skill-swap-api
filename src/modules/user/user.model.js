import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const SkillSchema = new mongoose.Schema({
  skillId: { type: Number, required: true },
  name: { type: String, required: true, lowercase: true },
  level: {
    type: String,
    enum: ["Beginner", "Intermediate", "Expert"],
    default: "Beginner"
  }
});

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
    password: { type: String, required: true, select: false }, // 'select: false' hides password by default in queries
    
    // --- Performance & Trust Fields (Denormalized) ---
    ratingAverage: { 
      type: Number, 
      default: 0,
      min: [0, 'Rating must be above 0'],
      max: [5, 'Rating must be below 5'],
      set: val => Math.round(val * 10) / 10 // Rounds 4.666 to 4.7
    },
    totalReviews: { type: Number, default: 0 },
    trustScore: { type: Number, default: 0 }, // Can be calculated based on verified certificates + ratings
    
    // --- Geospatial Indexing ---
    location: {
      type: { type: String, default: "Point", enum: ["Point"] },
      coordinates: { type: [Number], index: "2dsphere" } // [longitude, latitude]
    },
    
    teachingSkills: [SkillSchema],
    learningSkills: [SkillSchema],
    
    // --- Administrative State ---
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// --- ARCHITECTURAL LOGIC ---

// 1. Skill Overlap Guard: Ensures data integrity before saving
UserSchema.pre("save", function (next) {
  if (!this.isModified("teachingSkills") && !this.isModified("learningSkills")) return next();
  
  const teachingIds = this.teachingSkills.map((s) => s.skillId);
  const overlap = this.learningSkills.some((s) =>
    teachingIds.includes(s.skillId)
  );
  
  if (overlap) return next(new Error("Logic Error: You cannot teach and learn the same skill ID."));
  next();
});

// 2. Security Hook: Automatic password hashing
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.env.SALT_WORK_FACTOR || await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 3. Helper Method: Verify password during login
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", UserSchema);