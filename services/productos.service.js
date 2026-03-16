export class ProductosService {
    constructor({modelProducto}) {
        this.modelProducto = modelProducto
    }

    async getAll(attributes, where = {} ) {
        try {    
           const data = await this.modelProducto.findAll(
                {
                    attributes: [...attributes],
                    where:{...where},
                    // raw: true
                }
            )
            return data
        } catch (error) {
            throw error
        }
    }

    
     async getById(attributes, where ) {
        try {
            const data = await this.modelProducto.findOne(
                {
                    attributes: [...attributes],
                    where:{...where},
                    // raw: true
                }
            )
            return data
        } catch (error) {
            throw error
        }
    }
}