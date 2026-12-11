import { DatabaseMethods } from '../../config/database/DatabaseMethods';
import { Utils } from '../../config/tools/Utils';
import { CustomExceptions } from '../../config/tools/CustomExceptions';

class GraphicsService {
    static async totalSales() {
        const res = await DatabaseMethods.query_one({
            query: "SELECT SUM(total) total FROM `order` WHERE status=3",
            params: []
        });
        return res;
    }

    static async bestSeller() {
        return await DatabaseMethods.query({
            // Aqui se agregan ventas globales por producto y categoria, sin ordenes canceladas.
            query: "SELECT p.name AS producto, SUM(od.quantity) AS cantidad, MONTH(o.date) AS mes, c.name AS categoria FROM order_details od INNER JOIN products p ON p.idproducts = od.products_idproducts INNER JOIN `order` o ON o.idorder = od.order_idorder JOIN category c ON p.category_idcategory = c.idcategory WHERE YEAR(o.date) = YEAR(NOW()) AND o.status <> 4 GROUP BY p.name, c.name, MONTH(o.date) ORDER BY cantidad DESC;",
            params: []
        });
    }

    static async bestClient() {
        return await DatabaseMethods.query({
            query: "SELECT client, COUNT(*) compras, SUM(total) total_compras FROM `order` GROUP BY client ORDER BY COUNT(*) DESC",
            params: []
        });
    }

    static async sales() {
        return await DatabaseMethods.query({
            query: "SELECT SUM(o.total) total, MONTH(o.date) mes FROM `order` o WHERE status=3 GROUP BY mes",
            params: []
        });
    }

    static async avgTime() {
        return await DatabaseMethods.query_one({
            query: "SELECT AVG(TIMESTAMPDIFF(MINUTE, start_order, finish_order)) minutos from `order`",
            params: []
        });
    }

    // Aqui se obtienen los productos mas pedidos por el cliente en el mes actual.
    static async customerBestSeller(idUser: string) {
        return await DatabaseMethods.query({
            // Filtra por idusers y mes actual; no incluye órdenes canceladas.
            query: "SELECT p.name AS producto, SUM(od.quantity) AS cantidad FROM order_details od INNER JOIN products p ON p.idproducts = od.products_idproducts INNER JOIN `order` o ON o.idorder = od.order_idorder WHERE o.users_idusers = ? AND o.status <> 4 AND MONTH(o.date) = MONTH(NOW()) AND YEAR(o.date) = YEAR(NOW()) GROUP BY p.name ORDER BY cantidad DESC LIMIT 5;",
            params: [idUser]
        });
    }
}

export { GraphicsService };