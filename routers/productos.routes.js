import { Router } from 'express'
import { ProductosService } from '../services/productos.service.js';
import { ProductosController } from '../controllers/productos.controller.js'
import { validarJWT } from '../middlewares/validar-jwt.js';

export const productosRouter = ({modelProducto} ) => {
  //Dependencias
  const productosService = new ProductosService({modelProducto})
  const productosController = new ProductosController({ productosService })
  const route = Router()
  

  route.get('/:id', validarJWT, productosController.getProducto)
  route.get('/', productosController.getProductos)

  return route
}