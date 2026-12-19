require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("../config/db");

async function seedDatabase() {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const name = "Sweety Demo User";
        const email = "demo@sweety.com";
        const password = "Sweety123";

        const passwordHash = await bcrypt.hash(password, 10);

        // Create demo user

        const userResult = await client.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email)
             DO UPDATE SET
                name = EXCLUDED.name,
                password_hash = EXCLUDED.password_hash
             RETURNING id`,
            [name, email, passwordHash]
        );

        const userId = userResult.rows[0].id;

        console.log("Demo user created successfully.");

        // Generate dates

        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(new Date());

        const currentDate = new Date(today);

        const yesterday = new Date(currentDate);

        yesterday.setUTCDate(yesterday.getUTCDate() - 1);

        const yesterdayDate = yesterday
            .toISOString()
            .slice(0, 10);

        const previousMonthDate = new Date(
            Date.UTC(
                currentDate.getUTCFullYear(),
                currentDate.getUTCMonth() - 1,
                15
            )
        ).toISOString().slice(0, 10);

        // Sample glucose readings

        const readings = [

            [today, "morning", 105],
            [today, "after_breakfast", 145],
            [today, "after_lunch", 155],
            [today, "after_dinner", 135],

            [yesterdayDate, "morning", 110],
            [yesterdayDate, "after_breakfast", 140],
            [yesterdayDate, "after_lunch", 150],
            [yesterdayDate, "after_dinner", 130],

            [previousMonthDate, "morning", 100],
            [previousMonthDate, "after_breakfast", 135],
            [previousMonthDate, "after_lunch", 145],
            [previousMonthDate, "after_dinner", 125]

        ];

        let insertedCount = 0;

        for (const reading of readings) {

            const result = await client.query(
                `INSERT INTO readings
                    (user_id, reading_date, time_slot, value)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT
                    (user_id, reading_date, time_slot)
                 DO NOTHING`,
                [userId, ...reading]
            );

            insertedCount += result.rowCount;

        }

        await client.query("COMMIT");

        console.log("Database seeded successfully.");
        console.log(`${insertedCount} new readings inserted.`);

        console.log("----------------------------");
        console.log("Demo Login Credentials");
        console.log("Email: demo@sweety.com");
        console.log("Password: Sweety123");
        console.log("----------------------------");

    } catch (error) {

        await client.query("ROLLBACK");

        console.error("Seeding failed:", error.message);

        process.exitCode = 1;

    } finally {

        client.release();

    }
}

seedDatabase()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());