const { DataTypes }= require("sequelize")
const sequelize = require("../config/database")

const User = sequelize.define(
    "User",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },

        usernmae: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        }, 

        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
    },
    {
        tableName: "Users",
        timestamps: false,
    }
);

module.exports = User;