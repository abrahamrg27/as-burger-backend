import {MenuModel} from '../models/MenuModel';
import { Utils } from '../../config/tools/Utils';
import { CustomExceptions } from '../../config/tools/CustomExceptions';

class MenuController{
    // Aqui se restringen las funciones de favoritos al cliente autenticado.
    private static customerId(req: any, res: any): string | null {
        if (Number(req.authenticatedUser?.rol) !== 3) {
            res.status(403).json({ error: true, msg: 'forbidden' });
            return null;
        }
        return req.authenticatedUser.idusers;
    }

    // Aqui se consultan los productos favoritos del cliente.
    static async viewFavorites(req: any, res: any) {
        const idusers = MenuController.customerId(req, res);
        if (!idusers) return;
        res.json(await MenuModel.viewFavorites(idusers));
    }

    // Aqui se agrega un producto a los favoritos del cliente.
    static async addFavorite(req: any, res: any) {
        const idusers = MenuController.customerId(req, res);
        if (!idusers) return;
        const productId = req.body?.productId;
        if (Utils.hasEmptyParams([productId])) throw new CustomExceptions('007');
        res.json(await MenuModel.addFavorite(idusers, productId));
    }

    // Aqui se quita un producto de los favoritos del cliente.
    static async removeFavorite(req: any, res: any) {
        const idusers = MenuController.customerId(req, res);
        if (!idusers) return;
        const params = req.query.params ? JSON.parse(req.query.params) : {};
        const productId = params.productId;
        if (Utils.hasEmptyParams([productId])) throw new CustomExceptions('007');
        res.json(await MenuModel.removeFavorite(idusers, productId));
    }

    static async viewIngredients(req: any, res: any){
        const result = await MenuModel.viewIngredients();

        res.json(result);
    }
}
export {MenuController};