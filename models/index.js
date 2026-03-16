import { detalle_soporte } from "./detalle_soporte.js";
import { perfiles } from "./perfiles.js";
import { productos } from "./productos.js";
import { soporte } from "./soporte.js";
import { usuarios } from "./usuarios.js";

export const Models = {
    modelPerfil: perfiles,
    modelUsuario: usuarios,
    modelSoporte: soporte,
    modelDetalleSoporte: detalle_soporte,
    modelProducto: productos
};