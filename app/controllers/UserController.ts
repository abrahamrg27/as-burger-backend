import { UserModel } from "../models/UserModel";
import { Utils } from "../../config/tools/Utils";
import { CustomExceptions } from "../../config/tools/CustomExceptions";
import { AuthModel } from "../models/AuthModel";
import { Jwt } from "../../config/tools/Jwt";

class UserController {
  // Aqui se limita la gestion general de usuarios al administrador.
  private static requireAdmin(req: any, res: any): boolean {
    if (Number(req.authenticatedUser?.rol) === 1) return true;
    res.status(403).json({ error: true, msg: 'forbidden' });
    return false;
  }

  // Aqui se obtiene el id del cliente desde el token autenticado.
  private static customerId(req: any, res: any): string | null {
    if (Number(req.authenticatedUser?.rol) !== 3) {
      res.status(403).json({ error: true, msg: 'forbidden' });
      return null;
    }
    return req.authenticatedUser.idusers;
  }

  // Aqui se consulta el perfil propio del cliente.
  static async viewOwnProfile(req: any, res: any) {
    const idusers = UserController.customerId(req, res);
    if (!idusers) return;

    const result = await UserModel.viewOwnProfile(idusers);
    if (result.error) return res.status(500).json(result);
    if (!result.msg) return res.status(404).json({ error: true, msg: 'Usuario no encontrado' });
    res.json(result);
  }

  // Aqui se actualiza el perfil y se renueva el token con los datos actuales.
  static async updateOwnProfile(req: any, res: any) {
    const idusers = UserController.customerId(req, res);
    if (!idusers) return;

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const password = typeof req.body?.password === 'string'
      ? req.body.password
      : '';
    if (Utils.hasEmptyParams([name, phone])) {
      throw new CustomExceptions('007');
    }
    if (password && password.length < 6) {
      return res.status(400).json({
        error: true,
        msg: 'La contraseña debe tener al menos 6 caracteres'
      });
    }

    const result = await UserModel.updateOwnProfile(
      idusers,
      name,
      phone,
      password || undefined
    );
    if (result.error) return res.json(result);

    const profile = {
      ...req.authenticatedUser,
      idusers,
      name,
      phone,
      rol: 3
    };
    res.json({
      error: false,
      msg: { ...profile, token: await Jwt.signIn(profile) }
    });
  }
  // Aqui se crea un usuario interno usando la ruta protegida del administrador.
  static async createUser(req: any, res: any) {
    if (!UserController.requireAdmin(req, res)) return;
    try {
      const { name, password, phone, rol } = req.body;
      if (Utils.hasEmptyParams([name, password, phone, rol]))
        throw new CustomExceptions("007");

      const result = await AuthModel.signUp(name, password, phone, rol);
      res.json(result);
    } catch (error) {
      if (error instanceof CustomExceptions) {
        res.status(400).json(error.GetOptions());
      } else {
        res.status(500).json({ error: true, message: "Internal Server Error" });
      }
    }
  }
  static async viewUsers(req: any, res: any) {
    if (!UserController.requireAdmin(req, res)) return;
    const result = await UserModel.viewUsers();
    res.json(result);
  }
  static async viewUser(req: any, res: any) {
    if (!UserController.requireAdmin(req, res)) return;
    const keyParams = req.query.params;
    let params;
    params = JSON.parse(keyParams);

    const { idusers } = params;
    if (Utils.hasEmptyParams([idusers])) throw new CustomExceptions('007');
    const result = await UserModel.viewUser(idusers);
    res.json(result);
  }
  static async updateUser(req:any, res:any){
    if (!UserController.requireAdmin(req, res)) return;
    const keyParams = req.query.params;
    let params;
    params = JSON.parse(keyParams);
    
    const {idusers,name,password,phone,rol} = params;
    if (Utils.hasEmptyParams([idusers,name,password,phone,rol]))
        throw new CustomExceptions("007");
  
      const result = await UserModel.updateUser(
        idusers,
        name,
        password,
        phone,
        rol
      );
  
      res.json(result);
  }
  static async deleteUser(req:any, res:any){
    if (!UserController.requireAdmin(req, res)) return;
    const keyParams = req.query.params;
    let params;
    params = JSON.parse(keyParams);
    
    const {idusers} = params;
    if (Utils.hasEmptyParams([idusers]))
        throw new CustomExceptions("007");
  
      const result = await UserModel.deleteUser(
        idusers
      );
  
      res.json(result);
  }
}
export { UserController };
