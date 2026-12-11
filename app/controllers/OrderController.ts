import { OrderModel } from "../models/OrderModel";
import { Utils } from "../../config/tools/Utils";
import { CustomExceptions } from "../../config/tools/CustomExceptions";

class OrderController {
  // Aqui se asigna al cliente autenticado y se fuerza el pedido para llevar.
  static async createOrder(req: any, res: any) {
    const { total, origin, comments, order_details } = req.body;
    const isCustomer = Number(req.authenticatedUser?.rol) === 3;
    // Un cliente no puede suplantar otro nombre o propietario desde la solicitud.
    const client = isCustomer ? req.authenticatedUser.name : req.body.client;
    const users_idusers = isCustomer ? req.authenticatedUser.idusers : req.body.users_idusers;
    if (
      Utils.hasEmptyParams([total, client, users_idusers, order_details]) ||
      !Array.isArray(order_details) ||
      order_details.length === 0
    ) {
      throw new CustomExceptions("007");
    }
    const safeOrderDetails = isCustomer
      ? order_details.map((detail: any) => ({ ...detail, order_type: 0 }))
      : order_details;

    const result = await OrderModel.createOrder(
      total,
      origin,
      comments,
      client,
      users_idusers,
      safeOrderDetails
    );

    res.json(result);
  }
  static async viewOrder(req: any, res: any) {
    const keyParams = req.query.params;
    let params;
    params = JSON.parse(keyParams);

    const { idorder } = params;
    if (Utils.hasEmptyParams([idorder])) throw new CustomExceptions('007');
    // El cliente solo puede consultar detalles de sus propias ordenes.
    const ownerId = Number(req.authenticatedUser?.rol) === 3
      ? req.authenticatedUser.idusers
      : undefined;
    const result = await OrderModel.viewOrder(idorder, ownerId);
    res.json(result);
  }
  static async viewOrders(req: any, res:any){
    // Para el cliente, el backend devuelve todo su historial usando el id del JWT.
    const ownerId = Number(req.authenticatedUser?.rol) === 3
      ? req.authenticatedUser.idusers
      : undefined;
    const result =  await OrderModel.viewOrders(ownerId);
    res.json(result);
  }
  static async updateStatus(req:any, res:any){
    if (Number(req.authenticatedUser?.rol) === 3) {
      return res.status(403).json({ error: true, msg: 'forbidden' });
    }
    const keyParams = req.query.params;
    let params;
    params = JSON.parse(keyParams);
    
    const {idorder,status,users_idusers} = params;
    if (Utils.hasEmptyParams([idorder,status, users_idusers]))
        throw new CustomExceptions("007");
  

      const result = await OrderModel.updateStatus(
        idorder,
        status,
        users_idusers
      );
  

      res.json(result);
  }
static async lastOrder(req:any,res:any){
    const keyParams = req.query.params;
    const params = keyParams ? JSON.parse(keyParams) : {};
    // Ignora cualquier id solicitado por el cliente y usa su identidad autenticada.
    const iduser = Number(req.authenticatedUser?.rol) === 3
      ? req.authenticatedUser.idusers
      : params.iduser;
    if (Utils.hasEmptyParams([iduser])) throw new CustomExceptions('007');
    const result = await OrderModel.lastOrder(iduser);
    res.json(result);
}
}
export { OrderController };
