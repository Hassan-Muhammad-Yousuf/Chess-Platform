
const sequelize = require("./config/database");
const User = require("./models/User");

async function testCRUD() {
    try {
        await sequelize.authenticate();

        // CREATE
        const newUser = await User.create({
            username: "Charlie",
            email: "charlie@example.com",
        });

        console.log("Created:", newUser.toJSON());

        // READ
        const users = await User.findAll();
        console.log("All users:", users.map(user => user.toJSON()));

        // UPDATE
        await newUser.update({
            username: "CharlieSmith",
        });

        console.log("Updated:", newUser.username);

        // DELETE
        await newUser.destroy();
        console.log("User deleted successfully.");

    } catch (error) {
        console.error("CRUD test failed:", error);
    } finally {
        await sequelize.close();
    }
}

testCRUD();
