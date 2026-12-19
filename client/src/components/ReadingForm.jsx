import { useState } from "react";
import api from "../services/api";

function ReadingForm({ onReadingAdded }) {

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const [date, setDate] = useState(today);
    const [slot, setSlot] = useState("morning");
    const [value, setValue] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (value.trim() === "") {
            setError("Please enter a glucose value.");
            return;
        }

        setLoading(true);

        try {

            const response = await api.post("/readings", {
                reading_date: date,
                time_slot: slot,
                value: Number(value)
            });

            setSuccess(response.data.message);
            setValue("");

            if (onReadingAdded) {
                onReadingAdded();
            }

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to add reading."
            );

        } finally {

            setLoading(false);
        }
    };

    return (

        <form className="reading-card" onSubmit={handleSubmit}>

            <h2>Add Glucose Reading</h2>

            {error && <p className="error">{error}</p>}

            {success && <p className="success">{success}</p>}

            <label htmlFor="reading-date">Reading Date</label>

            <input
                id="reading-date"
                type="date"
                value={date}
                max={today}
                onChange={(e) => setDate(e.target.value)}
                required
            />

            <label htmlFor="time-slot">Time Slot</label>

            <select
                id="time-slot"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
            >
                <option value="morning">Morning (fasting)</option>

                <option value="after_breakfast">After breakfast</option>

                <option value="after_lunch">After lunch</option>

                <option value="after_dinner">After dinner</option>

            </select>

            <label htmlFor="glucose-value">
                Glucose Value (mg/dl)
            </label>

            <input
                id="glucose-value"
                type="number"
                step="any"
                placeholder="Enter glucose value"
                value={value}
                onChange={(e) => setValue(e.target.value)}
            />

            <button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Add Reading"}
            </button>

        </form>
    );
}

export default ReadingForm;