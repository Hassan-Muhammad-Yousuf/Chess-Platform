
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define(
    "User",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },

        username: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,

            // Setter: store usernames in lowercase
            set(value) {
                this.setDataValue("username", value.toLowerCase());
            },
        },

        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },

        // Getter: calculate full name (not stored in database)
        fullName: {
            type: DataTypes.VIRTUAL,

            get() {
                return this.username;
            },
        },
    },
    {
        tableName: "Users",
        timestamps: false,
    }
);

module.exports = User;
