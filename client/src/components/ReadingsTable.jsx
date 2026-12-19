function ReadingsTable({ readings, loading }) {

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