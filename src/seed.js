import mongoose from 'mongoose';
import User from './modules/user/user.model.js';
import { env } from './config/env.js';

const seedUsers = [
  {
    name: "Alex Guitarist",
    email: "alex@example.com",
    password: "password123",
    location: { type: "Point", coordinates: [-73.935242, 40.730610] }, // New York
    teachingSkills: [{ skillId: 10, name: "Guitar", level: "Expert" }],
    learningSkills: [{ skillId: 20, name: "Javascript", level: "Beginner" }],
    ratingAverage: 4.8
  },
  {
    name: "Sam Coder",
    email: "sam@example.com",
    password: "password123",
    location: { type: "Point", coordinates: [-73.940000, 40.740000] }, // Very close to Alex
    teachingSkills: [{ skillId: 20, name: "Javascript", level: "Expert" }],
    learningSkills: [{ skillId: 10, name: "Guitar", level: "Intermediate" }],
    ratingAverage: 4.5
  },
  {
    name: "Jordan Chef",
    email: "jordan@example.com",
    password: "password123",
    location: { type: "Point", coordinates: [-118.243685, 34.052234] }, // Los Angeles (Too far for Alex/Sam)
    teachingSkills: [{ skillId: 30, name: "Cooking", level: "Expert" }],
    learningSkills: [{ skillId: 10, name: "Guitar", level: "Beginner" }]
  }
];

const runSeed = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    // Clear existing users to prevent duplicate errors
    await User.deleteMany({});
    console.log("Cleared existing users.");

    // Insert new seed data
    // Note: The pre-save hook in the model will hash these passwords
    await User.create(seedUsers);

    console.log("Successfully seeded 3 users!");
    process.exit();
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

runSeed();