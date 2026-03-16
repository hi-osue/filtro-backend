import { DataTypes } from "sequelize";
import  {dbSoporte}  from "../database/connection.js";


export const usuarios = dbSoporte.define('usuarios', {
    usuario_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false 
    },
    perfil_id_fk:{
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    usuario_username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    usuario_clave: {
        type: DataTypes.STRING(250),
        allowNull: false,
    },
    usuario_nombre: {
        type: DataTypes.STRING(200),
        allowNull: false,
    },
    usuario_identificacion: {
        type: DataTypes.STRING(13),
        allowNull: false,
    },
    usuario_correo: {
        type: DataTypes.STRING(250),
        allowNull: true,
        defaultValue: null
    },
    usuario_telefono: {
        type: DataTypes.STRING(20),
        allowNull: true,
        defaultValue: null
    },
    usuario_activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
},{
    tableName: 'usuarios',
    freezeTableName: true,
    timestamps: false,
}
)

