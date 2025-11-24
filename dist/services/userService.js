"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listUsers = exports.authenticateUser = exports.createUser = void 0;
const crypto_1 = require("crypto");
const client_1 = require("../db/client");
const password_1 = require("../utils/password");
const jwt_1 = require("../utils/jwt");
const createUser = async (input) => {
    const { email, password, role, firstName, lastName, phone } = input;
    const found = client_1.db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (found) {
        throw new Error('Email already registered');
    }
    const id = (0, crypto_1.randomUUID)();
    const passwordHash = await (0, password_1.hashPassword)(password);
    client_1.db.prepare(`INSERT INTO users (id, email, passwordHash, role, firstName, lastName, phone)
     VALUES (?, ?, ?, ?, ?, ?, ?)`).run(id, email, passwordHash, role, firstName, lastName, phone);
    return { id, email, role, firstName, lastName, phone };
};
exports.createUser = createUser;
const authenticateUser = async (email, password) => {
    const user = client_1.db
        .prepare('SELECT id, email, passwordHash, role, firstName, lastName FROM users WHERE email = ?')
        .get(email);
    if (!user) {
        throw new Error('Invalid credentials');
    }
    const valid = await (0, password_1.verifyPassword)(password, user.passwordHash);
    if (!valid) {
        throw new Error('Invalid credentials');
    }
    const token = (0, jwt_1.signToken)({ userId: user.id, role: user.role });
    return {
        token,
        user: {
            id: user.id,
            email: user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName,
        },
    };
};
exports.authenticateUser = authenticateUser;
const listUsers = () => client_1.db.prepare('SELECT id, email, role, firstName, lastName FROM users').all();
exports.listUsers = listUsers;
//# sourceMappingURL=userService.js.map