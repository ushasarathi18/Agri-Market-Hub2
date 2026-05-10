import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import categoriesRouter from "./categories";
import productsRouter from "./products";
import cartRouter from "./cart";
import ordersRouter from "./orders";
import schemesRouter from "./schemes";
import usersRouter from "./users";
import statsRouter from "./stats";
import openaiRouter from "./openai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(categoriesRouter);
router.use(productsRouter);
router.use(cartRouter);
router.use(ordersRouter);
router.use(schemesRouter);
router.use(usersRouter);
router.use(statsRouter);
router.use(openaiRouter);

export default router;
