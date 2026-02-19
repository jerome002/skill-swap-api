import User from "./user.model.js";
import { generateToken } from "../../utils/jwt.js";

// @desc    Register a new user
// @route   POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password, lat, lng, teachingSkills, learningSkills } = req.body;

    // 1. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // 2. Create user (The pre-save hook in our model handles hashing)
    const user = await User.create({
      name,
      email,
      password,
      location: { 
        type: "Point", 
        coordinates: [parseFloat(lng), parseFloat(lat)] 
      },
      teachingSkills: teachingSkills || [],
      learningSkills: learningSkills || []
    });

    // 3. Respond with token and non-sensitive data
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id)
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user and explicitly select the hidden password field
    const user = await User.findOne({ email }).select("+password");

    // 2. Use the model method we wrote (matchPassword) for cleaner code
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      // Generic message to prevent hackers from identifying valid emails
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error during login" });
  }
};