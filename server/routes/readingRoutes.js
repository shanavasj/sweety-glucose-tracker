const express = require("express");
const { addReading } = require("../controllers/readingController");
const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authenticate, addReading);

module.exports = router;