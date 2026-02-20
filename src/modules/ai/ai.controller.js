import { getAIPoweredMatches } from "./matching.service.js";

export const getSuggestedMatches = async (req, res) => {
  try {
    // req.user is already populated by our 'protect' middleware
    const suggestions = await getAIPoweredMatches(req.user);
    
    res.status(200).json({
      status: "success",
      results: suggestions.length,
      data: suggestions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
