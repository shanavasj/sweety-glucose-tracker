import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ReadingForm from "../components/ReadingForm";
import ReadingsTable from "../components/ReadingsTable";
import api from "../services/api";

function Dashboard() {

    const navigate = useNavigate();

    const [readings, setReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingReading, setEditingReading] = useState(null);
    const [success, setSuccess] = useState("");

    const fetchReadings = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const response = await api.get("/readings");

            setReadings(response.data.readings);

        } catch (error) {

            if (error.response?.status === 401) {

                localStorage.removeItem("token");
                navigate("/login", { replace: true });
                return;

            }

            setError(
                error.response?.data?.message ||
                "Unable to fetch readings."
            );

        } finally {

            setLoading(false);

        }

    }, [navigate]);

    useEffect(() => {

        fetchReadings();

    }, [fetchReadings]);

    const handleEdit = (reading) => {

        setSuccess("");
        setEditingReading(reading);

    };

    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this reading?"
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setSuccess("");

        try {

            await api.delete(`/readings/${id}`);

            if (editingReading?.id === id) {
                setEditingReading(null);
            }

            setSuccess("Reading deleted successfully.");

            await fetchReadings();

        } catch (error) {

            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                navigate("/login", { replace: true });
                return;
            }

            setError(
                error.response?.data?.message ||
                "Unable to delete reading."
            );

        }
    };

    const handleReadingSaved = async () => {

        if (editingReading) {
            setSuccess("Reading updated successfully.");
        } else {
            setSuccess("");
        }

        await fetchReadings();

    };

    const handleLogout = () => {

        localStorage.removeItem("token");

        navigate("/login", { replace: true });

    };

    return (

        <div className="dashboard">

            <header className="dashboard-header">

                <h1>Sweety</h1>

                <button onClick={handleLogout}>
                    Logout
                </button>

            </header>

            <h2>Welcome to Sweety</h2>

            <p>Track and manage your blood glucose readings.</p>

            {error && <p className="error">{error}</p>}

            {success && <p className="success">{success}</p>}

            <div className="dashboard-grid">

                <ReadingForm
                    key={editingReading?.id ?? "new"}
                    editingReading={editingReading}
                    onReadingAdded={handleReadingSaved}
                    onCancelEdit={() => setEditingReading(null)}
                />

                <ReadingsTable
                    readings={readings}
                    loading={loading}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />

            </div>

        </div>
    );
}

export default Dashboard;