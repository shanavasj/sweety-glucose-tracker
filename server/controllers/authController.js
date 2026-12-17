const bcrypt = require("bcrypt");
const pool = require("../config/db");

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        // Validate required fields
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Name, email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            !emailRegex.test(normalizedEmail) ||
            normalizedEmail.length > 255
        ) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        if (name.trim().length > 100) {
            return res.status(400).json({
                message: "Name cannot exceed 100 characters."
            });
        }

        // Validate password
        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Password must have at least 8 characters and at most 72 bytes."
            });
        }

        // Check if email already exists
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Insert user into database
        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, name, email`,
            [name.trim(), normalizedEmail, passwordHash]
        );

        return res.status(201).json({
            message: "Registration successful.",
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        console.error("Registration failed:", error.message);

        return res.status(500).json({
            message: "Something went wrong. Please try again."
        });
    }
};

module.exports = { register };