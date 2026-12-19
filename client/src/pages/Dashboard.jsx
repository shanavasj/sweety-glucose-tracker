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

            <div className="dashboard-grid">

                <ReadingForm
                    onReadingAdded={fetchReadings}
                />

                <ReadingsTable
                    readings={readings}
                    loading={loading}
                />

            </div>

        </div>
    );
}

export default Dashboard;