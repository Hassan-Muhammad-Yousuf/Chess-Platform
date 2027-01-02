
const sequelize = require("./config/database");
const User = require("./models/User");

async function synchronizeDatabase() {
    try {
        await sequelize.authenticate();
        console.log("Database connected.");

        await sequelize.sync();

        console.log("Database synchronization successful.");

        console.log("Users table:", User.getTableName());
    } catch (error) {
        console.error("Synchronization failed:", error);
    } finally {
        await sequelize.close();
    }
}

synchronizeDatabase();
