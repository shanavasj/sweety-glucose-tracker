function ReadingsTable({ readings, loading, onEdit, onDelete }) {

    const slotLabels = {
        morning: "Morning (fasting)",
        after_breakfast: "After breakfast",
        after_lunch: "After lunch",
        after_dinner: "After dinner"
    };

    return (
        <div className="table-card">

            <h2>Glucose Reading History</h2>

            {loading ? (

                <p>Loading readings...</p>

            ) : readings.length === 0 ? (

                <p>No glucose readings found.</p>

            ) : (

                <div className="table-wrapper">

                    <table className="readings-table">

                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Time Slot</th>
                                <th>Glucose (mg/dl)</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {readings.map((reading) => (

                                <tr key={reading.id}>

                                    <td>{reading.reading_date}</td>

                                    <td>
                                        {slotLabels[reading.time_slot]}
                                    </td>

                                    <td>{reading.value}</td>

                                    <td>
                                        <div className="action-buttons">

                                            <button
                                                className="edit-btn"
                                                onClick={() => onEdit(reading)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-btn"
                                                onClick={() => onDelete(reading.id)}
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default ReadingsTable;