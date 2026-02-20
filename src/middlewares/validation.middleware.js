import Joi from 'joi';

/**
 * Higher-order function to validate request body against a Joi schema.
 * Configured to handle multipart/form-data quirks.
 */
const validate = (schema) => (req, res, next) => {
  // abortEarly: false - returns all errors found, not just the first one
  // allowUnknown: true - ignores fields like 'avatar' that Multer might leave in the body
  const { error } = schema.validate(req.body, { 
    abortEarly: false, 
    allowUnknown: true 
  }); 
  
  if (error) {
    const errorMessage = error.details.map((detail) => detail.message).join(', ');
    return res.status(400).json({ 
      status: "error",
      message: errorMessage 
    });
  }
  next();
};

// --- SCHEMAS ---

/**
 * Validates registration data.
 * Note: teachingSkills and learningSkills are allowed as Strings to support Postman form-data.
 */
export const validateRegistration = validate(
  Joi.object({
    name: Joi.string().min(2).max(50).required().trim(),
    email: Joi.string().email().required().lowercase(),
    password: Joi.string().min(8).required(),
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required(),

    // Accepts either a real array (JSON) or a stringified array (form-data)
    teachingSkills: Joi.alternatives().try(
      Joi.array().items(
        Joi.object({
          skillId: Joi.number().required(),
          name: Joi.string().required(),
          level: Joi.string().valid('Beginner', 'Intermediate', 'Expert')
        })
      ),
      Joi.string()
    ).required(),

    learningSkills: Joi.alternatives().try(
      Joi.array().items(
        Joi.object({
          skillId: Joi.number().required(),
          name: Joi.string().required(),
          level: Joi.string().valid('Beginner', 'Intermediate', 'Expert')
        })
      ),
      Joi.string()
    ).required(),
  })
);

/**
 * Validates login credentials.
 */
export const validateLogin = validate(
  Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  })
);

/**
 * Validates a swap request between two users.
 */
export const validateSwapRequest = validate(
  Joi.object({
    receiverId: Joi.string().hex().length(24).required(), // MongoDB ObjectId check
    skillWanted: Joi.number().required(),
    skillOffered: Joi.number().required(),
    message: Joi.string().max(500).allow('', null)
  })
);