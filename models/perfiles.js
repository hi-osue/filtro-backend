import { dbSoporte } from "../database/connection.js";
import { DataTypes } from "sequelize";

export const perfiles = dbSoporte.define('perfiles', {
    perfil_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    perfil_tipo:{
        type: DataTypes.STRING(50),
        allowNull: false,
    },
    perfil_activo: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: true
    }
},{
    tableName: 'perfiles',
    freezeTableName: true,
    timestamps: false,
}
)