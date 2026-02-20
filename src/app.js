import express from "express";
import cors from "cors";
import userRouter from "./modules/user/user.routes.js";
import swapRouter from "./modules/swap/swap.routes.js";
import reviewRouter from "./modules/review/review.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());

// Module Routes
app.use("/api/users", userRouter);
app.use("/api/swaps", swapRouter);
app.use("/api/reviews", reviewRouter);

// Global Error Middleware (inside src/middlewares/)
app.use(errorHandler);

export default app;