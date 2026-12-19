import { useState } from "react";
import api from "../services/api";

function ReadingForm({
    onReadingAdded,
    editingReading,
    onCancelEdit
}) {

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const [date, setDate] = useState(
        editingReading?.reading_date || today
    );

    const [slot, setSlot] = useState(
        editingReading?.time_slot || "morning"
    );

    const [value, setValue] = useState(
        editingReading ? String(editingReading.value) : ""
    );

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

        const readingData = {
            reading_date: date,
            time_slot: slot,
            value: Number(value)
        };

        try {

            let response;

            if (editingReading) {

                response = await api.put(
                    `/readings/${editingReading.id}`,
                    readingData
                );

            } else {

                response = await api.post(
                    "/readings",
                    readingData
                );

            }

            setSuccess(response.data.message);
            setValue("");

            await onReadingAdded();

            if (editingReading) {
                onCancelEdit();
            }

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to save reading."
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <form className="reading-card" onSubmit={handleSubmit}>

            <h2>
                {editingReading
                    ? "Edit Glucose Reading"
                    : "Add Glucose Reading"}
            </h2>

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

                {loading
                    ? "Saving..."
                    : editingReading
                        ? "Update Reading"
                        : "Add Reading"}

            </button>

            {editingReading && (

                <button
                    type="button"
                    className="cancel-btn"
                    onClick={onCancelEdit}
                    disabled={loading}
                >
                    Cancel
                </button>

            )}

        </form>
    );
}

export default ReadingForm;