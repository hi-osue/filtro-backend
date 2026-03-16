import { request, response } from "express"

export class ProductosController {

    constructor({productosService}) { 
        this.productosService = productosService
    }

    getProducto = async(req = request, res = response) => {
        try {
            const { id } = req.params;
            const data = await this.productosService.getById(['producto_id', 'producto_nombre', 'producto_activo'], {producto_id: id});
            return res.status(200).json(data);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: error });
        }

    }

    getProductos = async(req = request, res = response) => {
        try {
            const data = await this.productosService.getAll(['producto_id', 'producto_nombre', 'producto_activo']);
            return res.status(200).json(data);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: error });
        }

    }
}