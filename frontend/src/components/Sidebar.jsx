import { Link } from "react-router-dom";
import "../styles/sidebar.css";

function Sidebar() {

    return (

        <div className="sidebar">

            <Link to="/dashboard" className="menu-item">
                🌾 Crop Recommendation
            </Link>

            <Link to="/disease" className="menu-item">
                🍀 Disease Detection
            </Link>

            <Link to="/fertilizer" className="menu-item">
                🧪 Fertilizer Recommendation
            </Link>

            <Link to="/weather" className="menu-item">
                ☁ Weather
            </Link>

            <Link to="/market" className="menu-item">
                💰 Market Price
            </Link>

            <Link to="/profile" className="menu-item">
                👤 Profile
            </Link>

        </div>

    );

}

export default Sidebar;