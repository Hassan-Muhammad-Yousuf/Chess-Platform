const sequelize = require("./config/database");
const User = require("./models/User");

async function testGettersAndSetters() {
    try {
        const user = await User.create({
            username: "CHARLIE",
            email: "charlie@example.com",
        })

        console.log("Stored Username:", user.username)
        console.log("Full name:", user.fullName)

        await user.destroy()
    } catch (error) {
        console.error("Test Failed:", error)        
    } finally {
        await sequelize.close()
    }
}

testGettersAndSetters()