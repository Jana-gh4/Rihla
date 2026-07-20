import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import tripsRouter from "./trips";
import planRouter from "./plan";
import activitiesRouter from "./activities";
import exploreRouter from "./explore";
import favoritesRouter from "./favorites";
import preferencesRouter from "./preferences";
import openaiRouter from "./openai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(tripsRouter);
router.use(planRouter);
router.use(activitiesRouter);
router.use(exploreRouter);
router.use(favoritesRouter);
router.use(preferencesRouter);
router.use(openaiRouter);

export default router;
