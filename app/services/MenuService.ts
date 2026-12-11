import { DatabaseMethods } from '../../config/database/DatabaseMethods';
import { Utils } from '../../config/tools/Utils';
import { CustomExceptions } from '../../config/tools/CustomExceptions';
import { RowDataPacket } from 'mysql2';

class MenuService{
    // Aqui se obtiene la lista persistente de productos favoritos.
    static async viewFavorites(idusers: string) {
        return await DatabaseMethods.query({
            query: "SELECT products_idproducts FROM user_favorites WHERE users_idusers = ?",
            params: [idusers]
        });
    }

    // Aqui se valida que el producto exista antes de guardarlo como favorito.
    static async addFavorite(idusers: string, productId: string) {
        const product = await DatabaseMethods.query_one({
            query: "SELECT idproducts FROM products WHERE idproducts = ? AND active = 1",
            params: [productId]
        });
        if (product.error) return product;
        if (!product.msg) {
            return { error: true, msg: 'Producto no encontrado o no disponible' };
        }

        return await DatabaseMethods.save({
            query: "INSERT IGNORE INTO user_favorites (users_idusers, products_idproducts) VALUES (?, ?)",
            params: [idusers, productId]
        });
    }

    // Aqui se elimina el favorito asociado al cliente autenticado.
    static async removeFavorite(idusers: string, productId: string) {
        return await DatabaseMethods.save({
            query: "DELETE FROM user_favorites WHERE users_idusers = ? AND products_idproducts = ?",
            params: [idusers, productId]
        });
    }

    static async viewIngredients(){
        const res = await DatabaseMethods.query({
            query: "SELECT p.idproducts, p.name, p.price, p.description, p.category_idcategory, c.name as name_category FROM products as p JOIN category c ON c.idcategory = p.category_idcategory WHERE p.active = 1 ORDER BY p.category_idcategory, p.name",
            params: []
        });
         if (res.error) return res;

         const msj = res.msg;
 
         if (typeof msj === 'string') {
             throw new CustomExceptions('004');
         }
        for (const [key, value] of Object.entries(msj)) {
             value.price = Number(value.price);
            const res2 = await DatabaseMethods.query({
                query: `
                    SELECT i.idingredients, i.name, i.extra, i.cost, i.stock, i.required 
                    FROM products_ingredients pi 
                    JOIN ingredients i ON i.idingredients = pi.ingredients_idingredients 
                    WHERE pi.products_idProducts = ? 
                    ORDER BY i.name`,
                params: [value.idproducts]
            });
    
            msj[Number(key)].ingredients = res2.msg;
        }
         return { error: false, msg: msj };
    }
}
export {MenuService};