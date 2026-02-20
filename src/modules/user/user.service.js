import User from "./user.model.js";

/**
 * Creates a new user record
 */
export const createUser = async (data) => {
  return await User.create(data);
};

/**
 * Finds a single user by email (useful for login/validation)
 */
export const findUserByEmail = async (email) => {
  return await User.findOne({ email });
};

/**
 * The AI Engine: Finds the best swap partners
 */
export const findMatches = async ({ lng, lat, skillId, mySkills = [], currentUserId }) => {
  return await User.aggregate([
    {
      // 1. Geospatial Filter: Start with people within 20km
      $geoNear: {
        near: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
        distanceField: "distance",
        maxDistance: 20000, 
        spherical: true,
        // Exclude self and only active users
        query: { 
          _id: { $ne: currentUserId }, 
          isActive: true 
        }
      }
    },
    { 
      // 2. Skill Filter: Must teach the skill the current user wants to learn
      $match: { "teachingSkills.skillId": Number(skillId) } 
    },
    {
      // 3. Mutual Match Calculation: 
      // Intersects their 'learning' list with your 'teaching' list
      $addFields: {
        isMutualMatch: {
          $gt: [
            { 
              $size: { 
                $setIntersection: [
                  { $ifNull: ["$learningSkills.skillId", []] }, 
                  mySkills 
                ] 
              } 
            },
            0
          ]
        }
      }
    },
    {
      // 4. Multi-Criteria Sort:
      // Priority 1: Do they want what I have? (isMutualMatch)
      // Priority 2: Are they highly rated? (ratingAverage)
      // Priority 3: Are they close? (distance)
      $sort: { isMutualMatch: -1, ratingAverage: -1, distance: 1 }
    },
    { 
      // Project fields to keep the response clean
      $project: {
        password: 0,
        __v: 0
      }
    },
    { $limit: 20 }
  ]);
};