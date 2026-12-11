import { DatabaseMethods } from "../../config/database/DatabaseMethods";
import { Utils } from "../../config/tools/Utils";
import { CustomExceptions } from "../../config/tools/CustomExceptions";

class UserService {
  // Aqui se consultan solo los campos editables del perfil del cliente.
  static async viewOwnProfile(idusers: string) {
    return await DatabaseMethods.query_one({
      query: "SELECT idusers, name, phone, rol FROM users WHERE idusers = ? AND rol = 3",
      params: [idusers],
    });
  }

  // Aqui se guarda el perfil y se cifra la contrasena solo si fue enviada.
  static async updateOwnProfile(
    idusers: string,
    name: string,
    phone: string,
    password?: string
  ) {
    const profile = await DatabaseMethods.query_one({
      query: "SELECT idusers FROM users WHERE idusers = ? AND rol = 3",
      params: [idusers],
    });
    if (profile.error) return profile;
    if (!profile.msg) {
      return { error: true, msg: 'El perfil del cliente no está disponible' };
    }

    const duplicate = await DatabaseMethods.query_one({
      query: "SELECT idusers FROM users WHERE name = ? AND idusers <> ? LIMIT 1",
      params: [name, idusers],
    });
    if (duplicate.error) return duplicate;
    if (duplicate.msg) {
      return { error: true, msg: 'El nombre de usuario ya está registrado' };
    }

    const query = password
      ? "UPDATE users SET name = ?, phone = ?, password = ? WHERE idusers = ? AND rol = 3"
      : "UPDATE users SET name = ?, phone = ? WHERE idusers = ? AND rol = 3";
    const params = password
      ? [name, phone, await Utils.hash(password), idusers]
      : [name, phone, idusers];

    return await DatabaseMethods.save({ query, params });
  }

  static async viewUsers() {
    const res = await DatabaseMethods.query({
      query:
        "SELECT u.idusers, u.name, u.phone, u.rol FROM users AS u WHERE u.rol NOT IN (4)",
      params: [],
    });
    return res;
  }
  static async viewUser(idusers: string) {

    const res = await DatabaseMethods.query({
      query:
        "SELECT u.idusers, u.name, u.phone, u.rol FROM users AS u WHERE u.idusers=?",
      params: [idusers],
    });
    if (res.error) return res;

    const msj = res.msg;

    if (typeof msj === "string") {
      throw new CustomExceptions("004");
    }
    if (!msj) throw new CustomExceptions("004");
    return { error: false, msg: msj };
  }
  static async updateUser(idusers: string,name:string,password: string,phone: string,rol: number){
    const password_with_hash = await Utils.hash(password);
    const queries = [
      {
          query: "UPDATE `users` SET name=?, password=?,phone=?,rol=? WHERE idusers=?",
          params: [name, password_with_hash, phone,rol, idusers]
      },
  ]
  
  return await DatabaseMethods.save_transaction(queries);
  }
  static async deleteUser(idusers: string){
    const queries = [
      {
          query: "UPDATE `users` SET rol=4 WHERE idusers=?",
          params: [idusers]
      },
  ]
  
  return await DatabaseMethods.save_transaction(queries);
  }
}
export { UserService };
