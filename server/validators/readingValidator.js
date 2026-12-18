const validSlots = [
    "morning",
    "after_breakfast",
    "after_lunch",
    "after_dinner"
];

const validateReading = (data) => {

    const { reading_date, time_slot, value } = data || {};

    // Check required glucose value
    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {
        return "Please enter a glucose value.";
    }

    // Check glucose range and whole number
    if (
        !Number.isInteger(value) ||
        value < 40 ||
        value > 600
    ) {
        return "Value must be between 40 and 600 mg/dl.";
    }

    // Check date format
    if (
        typeof reading_date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(reading_date)
    ) {
        return "Please enter a valid date.";
    }

    const date = new Date(reading_date);

    // Check whether date actually exists
    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== reading_date
    ) {
        return "Please enter a valid date.";
    }

    // Get today's date in Indian time
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    // Prevent future dates
    if (reading_date > today) {
        return "Date cannot be in the future.";
    }

    // Check time slot
    if (!validSlots.includes(time_slot)) {
        return "Please select a valid time slot.";
    }

    return null;
};

module.exports = { validateReading };