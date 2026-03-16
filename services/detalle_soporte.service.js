export class DetalleSoporteService {
    constructor({modelDetalleSoporte}) {
        this.modelDetalleSoporte = modelDetalleSoporte
    }

    async getById(attributes, where = {}, include = [], raw = true) {
        try {
            const data = await this.modelDetalleSoporte.findOne(
                {
                    attributes: [...attributes],
                    where:{...where},
                    // raw: true,
                    include: include,
                    raw: raw
                }
            )
            return data
        } catch (error) {
            throw error
        }
    }
    async upsert(body) {
        try {
            const [instance, created] = await this.modelDetalleSoporte.upsert(body
            )
            return instance
        } catch (error) {
            throw error
        }
    }
}