const express = require("express");
const { getReports } = require("../controllers/reportController");
const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticate, getReports);

module.exports = router;