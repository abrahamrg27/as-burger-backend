import {MenuService} from '../services/MenuService';
import { Utils } from '../../config/tools/Utils';
import { CustomExceptions } from '../../config/tools/CustomExceptions';

class MenuModel{
    static async viewFavorites(idusers: string) {
        return await MenuService.viewFavorites(idusers);
    }
    static async addFavorite(idusers: string, productId: string) {
        return await MenuService.addFavorite(idusers, productId);
    }
    static async removeFavorite(idusers: string, productId: string) {
        return await MenuService.removeFavorite(idusers, productId);
    }
    static async viewIngredients(){
        return await MenuService.viewIngredients();
    }
}
export {MenuModel};