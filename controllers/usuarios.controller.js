import { request, response } from "express"
import { generateAccessToken } from "../middlewares/genera-token.js";

export class UsuariosController {

    constructor({usuariosService}) { 
        this.usuariosService = usuariosService;
    }

    getUsuarios = async(req = request, res = response) => {
        try {
            const data = await this.usuariosService.getAll([                        
                "usuario_id",
                "usuario_nombre",
                "usuario_identificacion",
                "usuario_correo",
                "usuario_telefono",
                "usuario_activo",]);
            return res.status(200).json(data);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: error });
        }

    }

    postLogin = async(req = request, res = response) => {
        try {
            const { usuario, clave } = req.body;
            const data = await this.usuariosService.getById([ 
                "usuario_id",                       
                "usuario_nombre",
                "usuario_identificacion",
                "usuario_correo",
                "usuario_telefono",], {usuario_username: usuario, usuario_clave: clave});
            if (!data) return res.status(500).json({ message: "Usuario o contraseña incorrecta" });
            data.token = generateAccessToken(data.dataValues || data);
            return res.status(200).json(data);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: error });
        }
    }
}