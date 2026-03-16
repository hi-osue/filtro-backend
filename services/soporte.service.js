export class SoporteService {
    constructor({modelSoporte}) {
        this.modelSoporte = modelSoporte
    }

    async getAll(attributes, where = {}, include = []) {
        try {    
           const data = await this.modelSoporte.findAll(
                {
                    attributes: [...attributes],
                    where:{...where},
                    // raw: true,
                    include: include,
                }
            )
            return data
        } catch (error) {
            throw error
        }
    }

    
     async getById(attributes, where = {}, include = [], raw = true, plain = true) {
        try {
            const data = await this.modelSoporte.findOne(
                {
                    attributes: [...attributes],
                    where:{...where},
                    // raw: true,
                    include: include,
                    raw: raw,
                    plain: plain
                }
            )
            return data
        } catch (error) {
            throw error
        }
    }

    async upsert(body, include = []) {
        try {
            const [instance, created] = await this.modelSoporte.upsert(body, {
                include: include
            }
            )
            return instance
        } catch (error) {
            throw error
        }
    }
}