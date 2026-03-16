import { request, response } from "express"

export class PerfilesController {

    constructor({perfilesService}) { 
        this.perfilesService = perfilesService;
    }

    getPerfil = async(req = request, res = response) => {
        try {
            const { id } = req.params;
            const data = await this.perfilesService.getById(['perfil_id', 'perfil_tipo', 'perfil_activo'], {perfil_id: id});
            return res.status(200).json(data);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: error });
        }

    }
}