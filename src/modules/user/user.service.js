import User from "./user.model.js";

export const createUser = async (data) => {
  return await User.create(data);
};

export const findUserByEmail = async (email) => {
  return await User.findOne({ email });
};

export const findMatches = async ({ lng, lat, skillId, mySkills = [] }) => {
  return await User.aggregate([
    {
      // 1. Find users within 20km
      $geoNear: {
        near: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
        distanceField: "distance",
        maxDistance: 20000, 
        spherical: true,
        query: { isActive: true } // Only search active users
      }
    },
    { 
      // 2. Filter for people teaching the skill I want
      $match: { "teachingSkills.skillId": Number(skillId) } 
    },
    {
      // 3. ARCHITECT MOVE: Calculate "Mutual Interest"
      // Check if this person's 'learningSkills' contains something I teach
      $addFields: {
        isMutualMatch: {
          $gt: [
            { $size: { $setIntersection: ["$learningSkills.skillId", mySkills] } },
            0
          ]
        }
      }
    },
    {
      // 4. Sort by Mutual Match first, then by Rating, then by Distance
      $sort: { isMutualMatch: -1, ratingAverage: -1, distance: 1 }
    },
    { $limit: 20 }
  ]);
};