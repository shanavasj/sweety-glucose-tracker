const {
    validateReading
} = require("../validators/readingValidator");

describe("Glucose Reading Validation", () => {

    const validReading = {
        reading_date: "2026-12-18",
        time_slot: "morning",
        value: 120
    };

    test("Accepts a valid glucose reading", () => {

        expect(validateReading(validReading)).toBeNull();

    });

    test("Rejects a missing glucose value", () => {

        const reading = {
            ...validReading,
            value: ""
        };

        expect(validateReading(reading))
            .toBe("Please enter a glucose value.");

    });

    test("Rejects glucose value below 40", () => {

        const reading = {
            ...validReading,
            value: 39
        };

        expect(validateReading(reading))
            .toBe("Value must be between 40 and 600 mg/dl.");

    });

    test("Rejects glucose value above 600", () => {

        const reading = {
            ...validReading,
            value: 601
        };

        expect(validateReading(reading))
            .toBe("Value must be between 40 and 600 mg/dl.");

    });

    test("Rejects decimal glucose values", () => {

        const reading = {
            ...validReading,
            value: 120.5
        };

        expect(validateReading(reading))
            .not.toBeNull();

    });

    test("Rejects future dates", () => {

        const reading = {
            ...validReading,
            reading_date: "2099-01-01"
        };

        expect(validateReading(reading))
            .toBe("Date cannot be in the future.");

    });

    test("Rejects invalid time slots", () => {

        const reading = {
            ...validReading,
            time_slot: "midnight"
        };

        expect(validateReading(reading))
            .not.toBeNull();

    });

    test("Rejects invalid calendar dates", () => {

        const reading = {
            ...validReading,
            reading_date: "2026-02-30"
        };

        expect(validateReading(reading))
            .not.toBeNull();

    });

    test("Accepts minimum glucose value of 40", () => {

        expect(validateReading({
            ...validReading,
            value: 40
        })).toBeNull();

    });

    test("Accepts maximum glucose value of 600", () => {

        expect(validateReading({
            ...validReading,
            value: 600
        })).toBeNull();

    });

});