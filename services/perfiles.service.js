export class PerfilesService {
    constructor({modelPerfil}) {
        this.modelPerfil = modelPerfil
    }

    async getAll(attributes, where ) {
        try {
           const data = await this.modelPerfil.findAll(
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
            const data = await this.modelPerfil.findOne(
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
}