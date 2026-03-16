export class UsuariosService {
    constructor({modelUsuario}) {
        this.modelUsuario = modelUsuario
    }

    async getAll(attributes, where ) {
        try {
           const data = await this.modelUsuario.findAll(
                {
                    attributes: [...attributes],
                    where:{...where},
                    raw: true
                }
            )
            return data
        } catch (error) {
            throw error
        }
    }

    
     async getById(attributes, where ) {
        try {
            const data = await this.modelUsuario.findOne(
                {
                    attributes: [...attributes],
                    where:{...where},
                    raw: true
                }
            )
            return data
        } catch (error) {
            throw error
        }
    }///funciones similares a las de otros servicios
}
///llama funciones que tipo de reportes para el dashboard 
// que backen-soporte arme toda la consulta en el sql
//reportes - cantidad - agrupar por producto dia y mes -consltar el producto y soporte par acompletar la vistaS - consulta que quiere quien ruc para ver quien hizo mas firmas 
// exportar la ruta y consumir en el front
//Soporte quien hizo el soporte 
// en fin crear un dashboard