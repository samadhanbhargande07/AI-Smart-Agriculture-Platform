import { useNavigate } from "react-router-dom";
import "../styles/navbar.css";
import logo from "../assets/logo.png";

function Navbar() {

    const navigate = useNavigate();

    const logout = () => {
        localStorage.clear();
        navigate("/");
    };

    return (
        <header className="navbar">

            <div className="navbar-left">

                <img
                    src={logo}
                    alt="logo"
                    className="logo"
                />

                <h2>
                    AI Smart Agriculture Platform
                </h2>

            </div>

            <button
                className="logout-btn"
                onClick={logout}
            >
                Logout
            </button>

        </header>
    );
}

export default Navbar;