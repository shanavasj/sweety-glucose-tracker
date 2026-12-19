import { useNavigate } from "react-router-dom";
import ReadingForm from "../components/ReadingForm";

function Dashboard() {

    const navigate = useNavigate();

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

            <ReadingForm />

        </div>
    );
}

export default Dashboard;