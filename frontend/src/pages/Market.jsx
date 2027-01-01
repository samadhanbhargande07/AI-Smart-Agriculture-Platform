import React, { useState } from "react";
import axios from "axios";
import "../styles/market.css";

import bg from "../assets/market-bg.jpg";

import {
  FaSearch,
  FaMapMarkerAlt,
  FaLeaf,
  FaArrowLeft
} from "react-icons/fa";

import { Link } from "react-router-dom";

function Market() {

  const [state, setState] = useState("Maharashtra");
  const [commodity, setCommodity] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  const states = [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal"
  ];

  const getMarketPrice = async (e) => {

    e.preventDefault();

    if (!commodity.trim()) {
      alert("Please Enter Crop Name");
      return;
    }

    setLoading(true);

    try {

      const res = await axios.get(
        `http://127.0.0.1:8000/api/market?state=${encodeURIComponent(
          state
        )}&commodity=${encodeURIComponent(commodity)}`
      );

      if (res.data.success) {
        setRecords(res.data.records);
      } else {
        alert(res.data.message);
        setRecords([]);
      }

    } catch (err) {

      console.log(err);
      alert("Unable to Fetch Live Market Price");

    }

    setLoading(false);

  };

  return (

    <div
      className="market-page"
      style={{
        backgroundImage: `url(${bg})`
      }}
    >

      <div className="market-overlay">

        <div className="market-card">

          <div className="top-row">

            <Link to="/dashboard" className="back-btn">
              <FaArrowLeft />
              Dashboard
            </Link>

          </div>

          <h1>📊 Live Market Price</h1>

          <p>Government Live Mandi Price</p>

          <form onSubmit={getMarketPrice}>

            <div className="input-box">

              <FaMapMarkerAlt className="icon" />

              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
              >
                {states.map((item, index) => (
                  <option key={index} value={item}>
                    {item}
                  </option>
                ))}
              </select>

            </div>

            <div className="input-box">

              <FaLeaf className="icon" />

              <input
                className="crop-input"
                type="text"
                placeholder="Enter Crop Name (Example : Tomato)"
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
                required
              />

            </div>

            <button
              type="submit"
              className="market-btn"
            >
              {loading ? "Loading..." : <><FaSearch /> Search</>}
            </button>
                        {records.length > 0 && (

              <div className="market-result">

                <h2>📈 Live Market Price</h2>

                <div className="table-wrapper">

                  <table className="market-table">

                    <thead>

                      <tr>

                        <th>Market</th>
                        <th>District</th>
                        <th>Commodity</th>
                        <th>Min Price</th>
                        <th>Max Price</th>
                        <th>Modal Price</th>
                        <th>Date</th>

                      </tr>

                    </thead>

                    <tbody>

                      {records.map((item, index) => (

                        <tr key={index}>

                          <td>{item.market}</td>

                          <td>{item.district}</td>

                          <td>{item.commodity}</td>

                          <td>₹ {item.min_price}</td>

                          <td>₹ {item.max_price}</td>

                          <td>₹ {item.modal_price}</td>

                          <td>{item.arrival_date}</td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              </div>

            )}

          </form>

          <div className="market-info">

            <div className="info-card">

              <h3>🌾 Today's Tips</h3>

              <p>
                Check today's mandi rates before selling your crops.
              </p>

            </div>

            <div className="info-card">

              <h3>📊 AI Suggestion</h3>

              <p>
                Compare prices across markets to maximize your profit.
              </p>

            </div>
                        <div className="info-card">

              <h3>🚜 Farmer Advice</h3>

              <p>
                Sell your produce when the modal price is highest for better profit.
              </p>

            </div>

          </div>

          <div className="footer">

            <p>
              © 2026 AI Smart Agriculture Platform |
              Developed by <b>Samadhan</b>
            </p>

          </div>

        </div>

      </div>
          </div>

  );

}

export default Market;