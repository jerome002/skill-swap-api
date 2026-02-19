import Joi from 'joi';

// Helper function to validate schema
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false }); // abortEarly: false shows all errors at once
  
  if (error) {
    const errorMessage = error.details.map((detail) => detail.message).join(', ');
    return res.status(400).json({ message: errorMessage });
  }
  next();
};

// --- SCHEMAS ---

// Registration Schema
export const validateRegistration = validate(
  Joi.object({
    name: Joi.string().min(2).max(50).required().trim(),
    email: Joi.string().email().required().lowercase(),
    password: Joi.string().min(8).required()
      .pattern(new RegExp('^[a-zA-Z0-9]{3,30}$'))
      .messages({
        'string.pattern.base': 'Password must be alphanumeric and between 3-30 characters'
      }),
    lat: Joi.number().min(-90).max(90).required(),
    lng: Joi.number().min(-180).max(180).required(),
    teachingSkills: Joi.array().items(
      Joi.object({
        skillId: Joi.number().required(),
        name: Joi.string().required(),
        level: Joi.string().valid('Beginner', 'Intermediate', 'Expert')
      })
    ),
    learningSkills: Joi.array().items(
      Joi.object({
        skillId: Joi.number().required(),
        name: Joi.string().required(),
        level: Joi.string().valid('Beginner', 'Intermediate', 'Expert')
      })
    )
  })
);

// Login Schema
export const validateLogin = validate(
  Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  })
);

// Swap Request Schema
export const validateSwapRequest = validate(
  Joi.object({
    receiverId: Joi.string().hex().length(24).required(), // Validates MongoDB ObjectId
    skillWanted: Joi.number().required(),
    skillOffered: Joi.number().required(),
    message: Joi.string().max(500)
  })
);