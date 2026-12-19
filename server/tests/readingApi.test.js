const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../config/db", () => ({
    query: jest.fn()
}));

const pool = require("../config/db");
const app = require("../app");

process.env.JWT_SECRET = "sweety-test-secret";

const token = jwt.sign(
    { userId: 1 },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
);

const validReading = {
    reading_date: "2026-12-18",
    time_slot: "morning",
    value: 120
};

beforeEach(() => {
    jest.resetAllMocks();
});

describe("Glucose Reading API", () => {

    test("Rejects requests without authentication", async () => {

        const response = await request(app)
            .get("/api/readings");

        expect(response.status).toBe(401);

    });

    test("Rejects invalid authentication token", async () => {

        const response = await request(app)
            .get("/api/readings")
            .set("Authorization", "Bearer invalid-token");

        expect(response.status).toBe(401);

    });

    test("Rejects duplicate time slots", async () => {

        pool.query.mockResolvedValueOnce({
            rows: [
                { time_slot: "morning" }
            ]
        });

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send(validReading);

        expect(response.status).toBe(409);

        expect(response.body.message)
            .toMatch(/already have/i);

        expect(pool.query).toHaveBeenCalledTimes(1);

    });

    test("Rejects more than four readings per day", async () => {

        pool.query.mockResolvedValueOnce({
            rows: [
                { time_slot: "morning" },
                { time_slot: "after_breakfast" },
                { time_slot: "after_lunch" },
                { time_slot: "after_dinner" }
            ]
        });

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send(validReading);

        expect(response.status).toBe(409);

        expect(response.body.message)
            .toMatch(/4 readings per day/i);

        expect(pool.query).toHaveBeenCalledTimes(1);

    });

    test("Successfully creates a valid reading", async () => {

        pool.query
            .mockResolvedValueOnce({
                rows: []
            })
            .mockResolvedValueOnce({
                rows: [
                    {
                        id: 1,
                        user_id: 1,
                        ...validReading
                    }
                ]
            });

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send(validReading);

        expect(response.status).toBe(201);

        expect(response.body.reading.value).toBe(120);

    });

    test("Fetches readings using authenticated user ID", async () => {

        pool.query.mockResolvedValueOnce({
            rows: []
        });

        const response = await request(app)
            .get("/api/readings")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(pool.query).toHaveBeenCalledWith(
            expect.stringMatching(/WHERE\s+user_id\s*=\s*\$1/i),
            [1]
        );

    });

    test("Prevents deleting another user's reading", async () => {

        pool.query.mockResolvedValueOnce({
            rows: [],
            rowCount: 0
        });

        const response = await request(app)
            .delete("/api/readings/99")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);

        expect(pool.query).toHaveBeenCalledWith(
            expect.stringMatching(/user_id\s*=\s*\$2/i),
            [ "99", 1 ]
        );

    });

});