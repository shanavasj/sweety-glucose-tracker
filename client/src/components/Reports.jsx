import { useState, useEffect } from "react";
import api from "../services/api";

function ReportCard({ title, report }) {

    return (
        <div className="report-card">

            <h3>{title}</h3>

            <p className="report-period">
                {report.date ||
                    `${report.startDate} to ${report.endDate}`}
            </p>

            {report.count === 0 ? (

                <p className="empty-report">
                    No readings available for this period.
                </p>

            ) : (

                <div className="stats-grid">

                    <div className="stat-item">
                        <span>Highest</span>
                        <strong>{report.highest}</strong>
                        <small>mg/dl</small>
                    </div>

                    <div className="stat-item">
                        <span>Lowest</span>
                        <strong>{report.lowest}</strong>
                        <small>mg/dl</small>
                    </div>

                    <div className="stat-item">
                        <span>Average</span>
                        <strong>
                            {Number(report.average).toFixed(1)}
                        </strong>
                        <small>mg/dl</small>
                    </div>

                    <div className="stat-item">
                        <span>Total Readings</span>
                        <strong>{report.count}</strong>
                    </div>

                </div>

            )}

        </div>
    );
}

function Reports({ refreshKey }) {

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    const [date, setDate] = useState(today);
    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const slotLabels = {
        morning: "Morning (fasting)",
        after_breakfast: "After breakfast",
        after_lunch: "After lunch",
        after_dinner: "After dinner"
    };

    useEffect(() => {

        const controller = new AbortController();

        const fetchReports = async () => {

            setLoading(true);
            setError("");

            try {

                const response = await api.get("/reports", {
                    params: { date },
                    signal: controller.signal
                });

                setReports(response.data);

            } catch (error) {

                if (!controller.signal.aborted) {
                    setReports(null);
                    setError(
                        error.response?.data?.message ||
                        "Unable to fetch reports."
                    );
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }
        };

        fetchReports();

        return () => controller.abort();

    }, [date, refreshKey]);

    return (

        <section className="reports-section">

            <h2>Glucose Reports</h2>

            <div className="report-filter">

                <label htmlFor="report-date">
                    Select Report Date
                </label>

                <input
                    id="report-date"
                    type="date"
                    value={date}
                    max={today}
                    onChange={(e) => {
                        if (e.target.value) {
                            setDate(e.target.value);
                        }
                    }}
                />

            </div>

            {error && <p className="error">{error}</p>}

            {loading ? (

                <p>Loading reports...</p>

            ) : reports && (

                <>

                    <div className="reports-grid">

                        <ReportCard
                            title="Daily Report"
                            report={reports.daily}
                        />

                        <ReportCard
                            title="Month-to-Date Report"
                            report={reports.monthToDate}
                        />

                        <ReportCard
                            title="Previous Month Report"
                            report={reports.monthly}
                        />

                    </div>

                    <div className="table-card daily-readings">

                        <h3>Daily Reading Breakdown</h3>

                        {reports.daily.readings.length === 0 ? (

                            <p>No readings found for this date.</p>

                        ) : (

                            <div className="table-wrapper">

                                <table className="readings-table">

                                    <thead>
                                        <tr>
                                            <th>Time Slot</th>
                                            <th>Glucose (mg/dl)</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {reports.daily.readings.map(
                                            (reading) => (

                                                <tr key={reading.time_slot}>

                                                    <td>
                                                        {slotLabels[reading.time_slot]}
                                                    </td>

                                                    <td>{reading.value}</td>

                                                </tr>

                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </>

            )}

        </section>
    );
}

export default Reports;