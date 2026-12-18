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
const getReadings = async (req, res) => {

    const userId = req.userId;

    try {

        const result = await pool.query(
            `SELECT id, reading_date::text, time_slot, value
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, id DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Readings fetched successfully.",
            readings: result.rows
        });

    } catch (error) {

        console.error("Get readings error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch readings."
        });
    }
};
const updateReading = async (req, res) => {

    const { id } = req.params;
    const userId = req.userId;

    const error = validateReading(req.body);

    if (error) {
        return res.status(400).json({
            message: error
        });
    }

    const { reading_date, time_slot, value } = req.body;

    if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
        return res.status(400).json({
            message: "Invalid reading ID."
        });
    }

    try {

        // Check whether the reading belongs to the user
        const existing = await pool.query(
            `SELECT id FROM readings
             WHERE id = $1 AND user_id = $2`,
            [id, userId]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        // Check other readings on the selected date
        const others = await pool.query(
            `SELECT time_slot FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             AND id != $3`,
            [userId, reading_date, id]
        );

        if (others.rows.length >= 4) {
            return res.status(409).json({
                message: "You can add only 4 readings per day."
            });
        }

        const duplicate = others.rows.some(
            row => row.time_slot === time_slot
        );

        if (duplicate) {
            return res.status(409).json({
                message: "A reading already exists for this time slot."
            });
        }

        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 value = $3,
                 updated_at = NOW()
             WHERE id = $4 AND user_id = $5
             RETURNING id, reading_date::text,
                       time_slot, value`,
            [reading_date, time_slot, value, id, userId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading updated successfully.",
            reading: result.rows[0]
        });

    } catch (error) {

        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this time slot."
            });
        }

        console.error("Update reading error:", error.message);

        return res.status(500).json({
            message: "Unable to update reading."
        });
    }
};
const deleteReading = async (req, res) => {

    const { id } = req.params;
    const userId = req.userId;

    if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
        return res.status(400).json({
            message: "Invalid reading ID."
        });
    }

    try {

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, userId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading deleted successfully."
        });

    } catch (error) {

        console.error("Delete reading error:", error.message);

        return res.status(500).json({
            message: "Unable to delete reading."
        });
    }
};
module.exports = { addReading, getReadings, updateReading, deleteReading };    