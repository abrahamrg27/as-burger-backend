import { OrderService } from "../services/OrderService";
import { Utils } from "../../config/tools/Utils";
import { CustomExceptions } from "../../config/tools/CustomExceptions";

class OrderModel {
  // Aqui se prepara la respuesta de orden con su propietario para eventos socket.
  static async createOrder(
    total: number,
    origin: string,
    comments: string,
    client: string,
    users_idusers: string,
    order_details: any
  ) {
    const res = await OrderService.createOrder(
      total,
      origin,
      comments,
      client,
      users_idusers,
      order_details
    );
    if (res.error) return res;

    const msj = res.msg;
    return {
      error: false,
      msg: {
        idorder: msj,
        client: client,
        total: total,
        status: 0,
        comments,
        // El socket usa este ID para filtrar eventos de pedidos ajenos.
        users_idusers,
      },
    };
  }
  // Aqui se consulta una orden y se puede limitar por su propietario.
  static async viewOrder(idorder: string, ownerId?: string) {
    return await OrderService.viewOrder(idorder, ownerId);
  }
  // Aqui se consulta el historial propio o la lista activa del personal.
  static async viewOrders(ownerId?: string){
    return await OrderService.viewOrders(ownerId);
  }
  // Aqui se actualiza el estado usando el usuario autenticado.
  static async updateStatus(idorder: string,status: number,users_idusers:string){
    return await OrderService.updateStatus(idorder,status,users_idusers);
  }
  // Aqui se consulta la ultima orden activa del cliente.
  static async lastOrder(iduser:string){
    return await OrderService.lastOrder(iduser);
  }
}
export { OrderModel };
