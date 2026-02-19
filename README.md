## SkillSwap API | Real-Time P2P Marketplace Engine

A production-grade, modular Node.js backend powering a peer-to-peer skill exchange marketplace. The platform enables users to discover local experts, propose structured skill swaps, communicate in real time, and build trust through a transparent reputation system.

Designed with scalability, security, and domain-driven architecture, this API supports modern marketplace workflows similar to platforms like Upwork and Fiverr, while integrating intelligent matching and real-time collaboration.

## Core Features
# Geospatial Matching

Discover nearby users within a defined radius using MongoDB’s $geoNear aggregation. This enables efficient location-based discovery and reduces latency in search operations.

## AI-Powered Skill Recommendations

A ranking algorithm analyzes:

Skill compatibility

Mutual learning opportunities

User preferences and interaction history

This ensures more relevant and personalized matches.

## Real-Time Notifications

Instant updates delivered through Socket.io for:

Swap requests

Messages

Status updates

System alerts

This improves responsiveness and engagement across the platform.

## Domain-Driven Design (DDD)

The architecture is modular and scalable, separating core business domains:

User

Swap

Chat

Notification

Review

AI Matching

This structure supports maintainability, testing, and future microservice migration.

## Automated Reputation System

User ratings are dynamically recalculated after every review submission, ensuring:

Transparency

Trust

Reliable performance indicators

## Security & Validation

JWT-based authentication

Password hashing with Bcrypt

Input validation with Joi

Protected transactional workflows

## Technology Stack
Runtime

Node.js (ES Modules)

Framework

Express.js

Database

MongoDB with Mongoose ODM

Real-Time Communication

Socket.io

Validation

Joi

Security

BcryptJS and JSON Web Tokens (JWT)

## Project Structure
src/
├── config/          # Environment configuration & database setup
├── middlewares/     # Authentication and validation layers
├── modules/         # Domain-driven feature modules
│   ├── ai/          # Matching and recommendation logic
│   ├── chat/        # Messaging and conversation history
│   ├── notification/# Persistent and real-time alerts
│   ├── review/      # Reputation and rating engine
│   ├── swap/        # Skill exchange transactions
│   └── user/        # Profiles, skills, and discovery
├── sockets/         # Socket.io setup and event management
├── utils/           # Shared utilities and helpers
├── app.js           # Express application configuration
└── server.js        # Application entry point


This architecture promotes:

Separation of concerns

Testability

Scalability

Clean code practices

## Installation & Setup
1. Clone the Repository
git clone https://github.com/your-username/skillswap-api.git
cd skillswap-api

2. Install Dependencies
npm install

3. Configure Environment Variables

Create a .env file in the root directory:

PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_super_secret_key
CLIENT_URL=http://localhost:3000

4. Run the Development Server
npm run dev

## API Endpoints (Quick Reference)
# User Module
Method	Endpoint	Description
POST	/api/users/register	Create a user profile
GET	/api/users/matches	Basic geospatial matching
GET	/api/users/profile	Retrieve authenticated user data
## Swap Module
Method	Endpoint	Description
POST	/api/swaps	Create a new skill swap
PATCH	/api/swaps/:id	Accept or decline a request
## AI Module
Method	Endpoint	Description
GET	/api/ai/suggestions	Get personalized ranked matches
## Real-Time Events (WebSockets)

Clients must subscribe by emitting a join event with their User ID.

Event	Direction	Payload
join	Client → Server	userId
NEW_SWAP_REQUEST	Server → Client	{ message, swapId, senderName }
SWAP_ACCEPTED	Server → Client	{ message, swapId }
NOTIFICATION_RECEIVED	Server → Client	Full notification object
🛡 Security & Best Practices
Idempotency

The Swap module prevents duplicate pending requests using MongoDB compound indexes.

## Authorization

All protected routes validate the authenticated user and ensure they are participants in the relevant transaction.

#Validation

Joi schemas enforce:

Password complexity

Request integrity

Data Integrity

Business rules enforce:

No duplicate skill overlaps

Secure transaction states

Consistent rating updates

## System Design Highlights

This backend is built with future scalability in mind and supports:

-Horizontal scaling

-Event-driven workflows

-Real-time interactions

-Intelligent recommendation systems

-Modular expansion

-Cloud-ready deployment

## License

This project is licensed under the MIT License.