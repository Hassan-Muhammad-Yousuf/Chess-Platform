const globals = require("globals");

module.exports = [
    {
        files: ["**/*.js"],
        ignores: ["node_modules/**", "chess-engine-service/node_modules/**"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "commonjs",
            globals: {
                ...globals.node,
                ...globals.browser,
            },
        },
        rules: {
            "no-unused-vars": "warn",
            "no-undef": "error",
            "no-console": "off",
        },
    },
];
