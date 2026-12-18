const pool = require("../config/db");
const { validateReading } = require("../validators/readingValidator");

const addReading = async (req, res) => {

    const error = validateReading(req.body);

    if (error) {
        return res.status(400).json({
            message: error
        });
    }

    const { reading_date, time_slot, value } = req.body;
    const userId = req.userId;

    try {

        // Check existing readings for the selected date
        const existing = await pool.query(
            `SELECT time_slot FROM readings
             WHERE user_id = $1 AND reading_date = $2`,
            [userId, reading_date]
        );

        // Check maximum daily readings
        if (existing.rows.length >= 4) {
            return res.status(409).json({
                message: "You can add only 4 readings per day."
            });
        }

        // Check duplicate time slot
        const duplicate = existing.rows.some(
            row => row.time_slot === time_slot
        );

        const slotLabels = {
            morning: "Morning (fasting)",
            after_breakfast: "After breakfast",
            after_lunch: "After lunch",
            after_dinner: "After dinner"
        };

        if (duplicate) {
            return res.status(409).json({
                message: `You already have an ${slotLabels[time_slot]} reading for this date.`
            });
        }

        // Insert glucose reading
        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, time_slot, value)
             VALUES ($1, $2, $3, $4)
             RETURNING id, user_id, reading_date::text,
                       time_slot, value`,
            [userId, reading_date, time_slot, value]
        );

        return res.status(201).json({
            message: "Reading added successfully.",
            reading: result.rows[0]
        });

    } catch (error) {

        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this time slot."
            });
        }

        console.error("Add reading error:", error.message);

        return res.status(500).json({
            message: "Unable to add reading."
        });
    }
};

module.exports = { addReading };