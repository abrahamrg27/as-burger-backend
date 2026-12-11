import { GraphicsModel } from "../models/GraphicsModel";
import { Utils } from "../../config/tools/Utils";
import { CustomExceptions } from "../../config/tools/CustomExceptions";

class GraphicsController {
  // Las metricas globales del negocio solo se exponen al rol administrador.
  private static requireAdmin(req: any, res: any): boolean {
    if (Number(req.authenticatedUser?.rol) === 1) return true;
    res.status(403).json({ error: true, msg: 'forbidden' });
    return false;
  }

  static async totalSales(req: any, res: any) {
    if (!GraphicsController.requireAdmin(req, res)) return;
    const result = await GraphicsModel.totalSales();
    res.json(result);
  }
  static async bestSeller(req: any, res: any) {
    if (!GraphicsController.requireAdmin(req, res)) return;
    const keyParams = req.query.params;
    let params;
    params = JSON.parse(keyParams);

    const { mes } = params;
    if (Utils.hasEmptyParams([mes])) throw new CustomExceptions("007");
    const result = await GraphicsModel.bestSeller(mes);
    res.json(result);
  }
  static async bestClient(req: any, res: any) {
    if (!GraphicsController.requireAdmin(req, res)) return;
    const result = await GraphicsModel.bestClient();
    res.json(result);
  }
  static async sales(req: any, res: any) {
    if (!GraphicsController.requireAdmin(req, res)) return;
    const result = await GraphicsModel.sales();
    res.json(result);
  }
  static async avgTime(req: any, res: any) {
    if (!GraphicsController.requireAdmin(req, res)) return;
    const result = await GraphicsModel.avgTime();
    res.json(result);
  }
  // Aqui se consultan los productos mas pedidos por el cliente en el mes actual.
  static async customerBestSeller(req: any, res: any) {
    if (Number(req.authenticatedUser?.rol) !== 3) {
      return res.status(403).json({ error: true, msg: 'forbidden' });
    }
    // El ID se toma del JWT; no se confía en un idUser enviado por el cliente.
    const idUser = req.authenticatedUser.idusers;
    if (Utils.hasEmptyParams([idUser])) throw new CustomExceptions("007");
    const result = await GraphicsModel.customerBestSeller(idUser);
    res.json(result);
}
}
export { GraphicsController };
