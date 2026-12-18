const pool = require("../config/db");
const { validateReading } = require("../validators/readingValidator");

const getStatistics = async (userId, startDate, endDate) => {

    const result = await pool.query(
        `SELECT
            MAX(value) AS highest,
            MIN(value) AS lowest,
            ROUND(AVG(value), 1) AS average,
            COUNT(*)::int AS count
         FROM readings
         WHERE user_id = $1
         AND reading_date BETWEEN $2 AND $3`,
        [userId, startDate, endDate]
    );

    const stats = result.rows[0];

    return {
        highest: stats.highest,
        lowest: stats.lowest,
        average: stats.average === null
            ? null
            : Number(stats.average),
        count: stats.count
    };
};

const getReports = async (req, res) => {

    const userId = req.userId;
    const { date } = req.query;

    // Reuse existing date validation
    const error = validateReading({
        reading_date: date,
        time_slot: "morning",
        value: 100
    });

    if (error) {
        return res.status(400).json({
            message: error
        });
    }

    try {

        const selectedDate = new Date(date);

        const year = selectedDate.getUTCFullYear();
        const month = selectedDate.getUTCMonth();

        const formatDate = d =>
            d.toISOString().slice(0, 10);

        const monthStart = date.slice(0, 7) + "-01";

        const previousMonthStart = formatDate(
            new Date(Date.UTC(year, month - 1, 1))
        );

        const previousMonthEnd = formatDate(
            new Date(Date.UTC(year, month, 0))
        );

        const daily = await getStatistics(
            userId, date, date
        );

        const monthToDate = await getStatistics(
            userId, monthStart, date
        );

        const monthly = await getStatistics(
            userId, previousMonthStart, previousMonthEnd
        );

        const dailyReadings = await pool.query(
            `SELECT id, reading_date::text,
                    time_slot, value
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2
             ORDER BY CASE time_slot
                WHEN 'morning' THEN 1
                WHEN 'after_breakfast' THEN 2
                WHEN 'after_lunch' THEN 3
                WHEN 'after_dinner' THEN 4
             END`,
            [userId, date]
        );

        return res.status(200).json({
            selectedDate: date,

            daily: {
                date,
                ...daily,
                readings: dailyReadings.rows
            },

            monthToDate: {
                startDate: monthStart,
                endDate: date,
                ...monthToDate
            },

            monthly: {
                startDate: previousMonthStart,
                endDate: previousMonthEnd,
                ...monthly
            }
        });

    } catch (error) {

        console.error("Report error:", error.message);

        return res.status(500).json({
            message: "Unable to generate reports."
        });
    }
};

module.exports = { getReports };