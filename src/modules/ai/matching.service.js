import User from "../user/user.model.js";

/**
 * Ranks potential matches for a user
 * @param {Object} currentUser - The user object from the database
 */
export const getAIPoweredMatches = async (currentUser) => {
  const { learningSkills, teachingSkills, location } = currentUser;

  // Extract IDs for set intersection logic
  const myInterests = learningSkills.map(s => s.skillId);
  const myOfferings = teachingSkills.map(s => s.skillId);

  return await User.aggregate([
    {
      // 1. Geospatial Filter: Start with people within 50km
      $geoNear: {
        near: location,
        distanceField: "distance",
        maxDistance: 50000,
        spherical: true,
        query: { _id: { $ne: currentUser._id }, isActive: true }
      }
    },
    {
      // 2. Add Scoring Fields
      $addFields: {
        // Points for teaching what I want
        teachingScore: {
          $size: { $setIntersection: ["$teachingSkills.skillId", myInterests] }
        },
        // Points for wanting to learn what I teach (The "Mutual" part)
        learningScore: {
          $size: { $setIntersection: ["$learningSkills.skillId", myOfferings] }
        }
      }
    },
    {
      // 3. Calculate Total Match Score
      // Formula: (Teaching * 3) + (Learning * 2) - (Distance in km / 10)
      $addFields: {
        matchScore: {
          $subtract: [
            { $add: [
                { $multiply: ["$teachingScore", 3] }, 
                { $multiply: ["$learningScore", 2] }
            ]},
            { $divide: ["$distance", 10000] } // Subtle penalty for distance
          ]
        }
      }
    },
    {
      // 4. Filter out people with zero skill synergy
      $match: { matchScore: { $gt: 0 } }
    },
    { $sort: { matchScore: -1 } },
    { $limit: 10 }
  ]);
};