const express = require("express");

const {
    register,
    login
} = require("../controllers/authController");

const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

// Protected test route
router.get("/me", authenticate, (req, res) => {
    res.status(200).json({
        message: "Authentication successful.",
        userId: req.userId
    });
});

module.exports = router;