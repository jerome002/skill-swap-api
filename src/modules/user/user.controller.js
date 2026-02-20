import User from "./user.model.js";
import { generateToken } from "../../utils/jwt.js";
import { uploadToCloudinary } from "../../utils/cloudinary.js";

/**
 * HELPER: Safely parses JSON strings from multipart/form-data
 * Removes whitespace and hidden characters that cause "Unexpected non-whitespace" errors
 */
const safeParse = (data) => {
  if (!data) return [];
  if (typeof data !== 'string') return data;

  try {
    // .trim() removes leading/trailing spaces or newlines from Postman
    return JSON.parse(data.trim());
  } catch (error) {
    console.error("❌ JSON Parse Error. Received:", data);
    throw new Error(`Invalid format in skills data: ${error.message}`);
  }
};

/**
 * @desc    Register a new user & get token
 * @route   POST /api/users/register
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, lat, lng, teachingSkills, learningSkills } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "User already exists" });

    // Handle profile picture
    let profileImage;
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      profileImage = result.secure_url;
    }

    const user = await User.create({
      name,
      email,
      password,
      profileImage,
      location: { 
        type: "Point", 
        coordinates: [parseFloat(lng), parseFloat(lat)] 
      },
      // Using safeParse to prevent "Unexpected non-whitespace character" errors
      teachingSkills: safeParse(teachingSkills),
      learningSkills: safeParse(learningSkills)
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profileImage: user.profileImage,
      token: generateToken(user._id)
    });
  } catch (error) {
    // If safeParse throws an error, it will be caught here
    res.status(400).json({ message: error.message });
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/users/login
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error during login" });
  }
};

/**
 * @desc    Get user profile
 * @route   GET /api/users/profile
 */
export const getUserProfile = async (req, res) => {
  res.json(req.user);
};

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 */
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    if (req.body.password) user.password = req.body.password;

    // Use safeParse for updates too
    if (req.body.teachingSkills) user.teachingSkills = safeParse(req.body.teachingSkills);
    if (req.body.learningSkills) user.learningSkills = safeParse(req.body.learningSkills);

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      user.profileImage = result.secure_url;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      profileImage: updatedUser.profileImage,
      token: generateToken(updatedUser._id),
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};