import { Router } from "express";
import { MenuController } from "../app/controllers/MenuController";
import { Middleware } from "../config/server/Middleware";

const router = Router();

router.get('/viewIngredients', Middleware(1), MenuController.viewIngredients);
router.get('/favorites', Middleware(1), MenuController.viewFavorites);
router.post('/favorites', Middleware(1), MenuController.addFavorite);
router.delete('/favorites', Middleware(1), MenuController.removeFavorite);

export default router;