import { dbSoporte } from "../database/connection.js";
import { DataTypes } from "sequelize";

export const productos = dbSoporte.define('productos', {
    producto_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    producto_nombre:{
        type: DataTypes.STRING(250),
        allowNull: false,
    },
    producto_activo: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: true
    }
},{
    tableName: 'productos',
    freezeTableName: true,
    timestamps: false,
}
)