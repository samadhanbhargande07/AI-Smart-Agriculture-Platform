import React, {
  useState,
  useEffect
} from "react";

import axios from "axios";

import "../styles/profile.css";

import bg from "../assets/profile-bg.jpg";

import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaSave,
  FaEdit,
  FaCamera,
  FaTrash
} from "react-icons/fa";


function Profile() {

  // =====================================================
  // LOGIN EMAIL
  // =====================================================

  const storedEmail =
    localStorage.getItem("userEmail") || "";


  // =====================================================
  // STATES
  // =====================================================

  const [edit, setEdit] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);


  // =====================================================
  // PROFILE PHOTO
  // =====================================================

  const [profilePhoto, setProfilePhoto] =
    useState(
      localStorage.getItem("profilePhoto") || ""
    );


  // =====================================================
  // USER
  // =====================================================

  const [user, setUser] =
    useState({

      name:
        localStorage.getItem("userName") || "",

      email:
        storedEmail,

      phone:
        localStorage.getItem("userPhone") || "",

      address:
        localStorage.getItem("userAddress") || ""

    });


  // =====================================================
  // LOAD PROFILE
  // =====================================================

  useEffect(() => {

    loadProfile();

  }, []);


  const loadProfile = async () => {

    const email =
      localStorage.getItem("userEmail");


    if (!email) {

      setLoading(false);

      return;

    }


    try {

      const url =
        `http://127.0.0.1:8000/api/profile/${encodeURIComponent(
          email
        )}`;


      const res =
        await axios.get(url);


      console.log(
        "PROFILE GET:",
        res.data
      );


      if (
        res.data &&
        res.data.success !== false
      ) {

        const profileData = {

          name:
            res.data.name ||
            localStorage.getItem("userName") ||
            "",

          email:
            res.data.email ||
            email,

          phone:
            res.data.phone ||
            localStorage.getItem("userPhone") ||
            "",

          address:
            res.data.address || ""

        };


        setUser(profileData);


        // Save local storage

        localStorage.setItem(
          "userName",
          profileData.name
        );

        localStorage.setItem(
          "userEmail",
          profileData.email
        );

        localStorage.setItem(
          "userPhone",
          profileData.phone
        );

        localStorage.setItem(
          "userAddress",
          profileData.address
        );

      }

    }

    catch (error) {

      console.error(
        "PROFILE GET ERROR:",
        error
      );

    }

    finally {

      setLoading(false);

    }

  };


  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;


    setUser((prev) => ({

      ...prev,

      [name]: value

    }));

  };


  // =====================================================
  // PHOTO UPLOAD
  // =====================================================

  const handlePhotoChange = (e) => {

    const file =
      e.target.files?.[0];


    if (!file) {

      return;

    }


    if (
      !file.type.startsWith("image/")
    ) {

      alert(
        "Please select an image."
      );

      return;

    }


    if (
      file.size >
      2 * 1024 * 1024
    ) {

      alert(
        "Image must be smaller than 2 MB."
      );

      return;

    }


    const reader =
      new FileReader();


    reader.onload = () => {

      const photo =
        reader.result;


      setProfilePhoto(photo);


      localStorage.setItem(
        "profilePhoto",
        photo
      );


      window.dispatchEvent(
        new Event("profilePhotoUpdated")
      );

    };


    reader.readAsDataURL(file);

  };


  // =====================================================
  // REMOVE PHOTO
  // =====================================================

  const removePhoto = () => {

    if (
      !window.confirm(
        "Do you want to remove profile photo?"
      )
    ) {

      return;

    }


    localStorage.removeItem(
      "profilePhoto"
    );


    setProfilePhoto("");


    window.dispatchEvent(
      new Event("profilePhotoUpdated")
    );

  };


  // =====================================================
  // SAVE PROFILE
  // =====================================================

  const saveProfile = async () => {

    const oldEmail =
      localStorage.getItem("userEmail");


    if (!oldEmail) {

      alert(
        "Please login again."
      );

      return;

    }


    if (!user.name.trim()) {

      alert(
        "Please enter your name."
      );

      return;

    }


    if (!user.email.trim()) {

      alert(
        "Please enter your email."
      );

      return;

    }


    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if (
      !emailPattern.test(
        user.email.trim()
      )
    ) {

      alert(
        "Please enter a valid email address."
      );

      return;

    }


    if (
      !/^[0-9]{10}$/.test(
        user.phone.trim()
      )
    ) {

      alert(
        "Enter valid 10 digit mobile number."
      );

      return;

    }


    setSaving(true);


    try {

      const url =
        `http://127.0.0.1:8000/api/profile/${encodeURIComponent(
          oldEmail
        )}`;


      const requestData = {

        name:
          user.name.trim(),

        email:
          user.email.trim().toLowerCase(),

        phone:
          user.phone.trim(),

        address:
          user.address.trim()

      };


      console.log(
        "PROFILE UPDATE REQUEST:",
        requestData
      );


      const res =
        await axios.put(
          url,
          requestData,
          {
            headers: {
              "Content-Type":
                "application/json"
            },

            timeout: 10000
          }
        );


      console.log(
        "PROFILE UPDATE:",
        res.data
      );


      if (
        !res.data ||
        res.data.success === false
      ) {

        throw new Error(
          res.data?.message ||
          "Profile update failed"
        );

      }


      const updatedUser = {

        name:
          res.data.name ||
          requestData.name,

        email:
          res.data.email ||
          requestData.email,

        phone:
          res.data.phone ||
          requestData.phone,

        address:
          res.data.address ||
          requestData.address

      };


      setUser(updatedUser);


      // =================================================
      // LOCAL STORAGE
      // =================================================

      localStorage.setItem(
        "userName",
        updatedUser.name
      );

      localStorage.setItem(
        "userEmail",
        updatedUser.email
      );

      localStorage.setItem(
        "userPhone",
        updatedUser.phone
      );

      localStorage.setItem(
        "userAddress",
        updatedUser.address
      );


      // Notify dashboard

      window.dispatchEvent(
        new Event("profileUpdated")
      );


      setEdit(false);


      alert(
        "Profile Updated Successfully ✅"
      );

    }

    catch (error) {

      console.error(
        "PROFILE UPDATE ERROR:",
        error
      );


      if (error.response) {

        alert(
          error.response.data?.detail ||
          error.response.data?.message ||
          "Profile Update Failed ❌"
        );

      }

      else {

        alert(
          "Cannot connect to backend ❌"
        );

      }

    }

    finally {

      setSaving(false);

    }

  };


  // =====================================================
  // CANCEL
  // =====================================================

  const cancelEdit = () => {

    setEdit(false);

    loadProfile();

  };


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (

      <div
        className="profile-page"
        style={{
          backgroundImage:
            `url(${bg})`
        }}
      >

        <div className="overlay">

          <div className="profile-card">

            <h1>
              Loading Profile...
            </h1>

          </div>

        </div>

      </div>

    );

  }


  // =====================================================
  // UI
  // =====================================================

  return (

    <div
      className="profile-page"
      style={{
        backgroundImage:
          `url(${bg})`
      }}
    >

      <div className="overlay">

        <div className="profile-card">

          {/* PROFILE PHOTO */}

          <div className="photo-container">

            <img
              src={
                profilePhoto ||
                "https://i.pravatar.cc/200"
              }
              alt="Profile"
              className="profile-image"
            />


            <label
              htmlFor="profilePhotoInput"
              className="photo-camera"
              title="Choose photo"
            >

              <FaCamera />

            </label>


            <input
              id="profilePhotoInput"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              style={{
                display: "none"
              }}
            />

          </div>


          {/* REMOVE PHOTO */}

          {profilePhoto && (

            <button
              type="button"
              className="remove-photo-btn"
              onClick={removePhoto}
            >

              <FaTrash />

              Remove Photo

            </button>

          )}


          {/* TITLE */}

          <h1>
            User Profile
          </h1>


          <p className="profile-subtitle">
            Manage your account information
          </p>


          {/* NAME */}

          <div className="input-box">

            <FaUser className="icon" />

            <input
              type="text"
              name="name"
              value={user.name}
              onChange={handleChange}
              disabled={!edit}
              placeholder="Full Name"
              autoComplete="name"
            />

          </div>


          {/* EMAIL */}

          <div className="input-box">

            <FaEnvelope className="icon" />

            <input
              type="email"
              name="email"
              value={user.email}
              onChange={handleChange}
              disabled={!edit}
              placeholder="Email"
              autoComplete="email"
            />

          </div>


          {/* PHONE */}

          <div className="input-box">

            <FaPhone className="icon" />

            <input
              type="tel"
              name="phone"
              value={user.phone}
              onChange={handleChange}
              disabled={!edit}
              placeholder="Mobile Number"
              maxLength={10}
              inputMode="numeric"
              autoComplete="tel"
            />

          </div>


          {/* ADDRESS */}

          <div className="input-box">

            <FaMapMarkerAlt className="icon" />

            <input
              type="text"
              name="address"
              value={user.address}
              onChange={handleChange}
              disabled={!edit}
              placeholder="Address"
              autoComplete="street-address"
            />

          </div>


          {/* BUTTONS */}

          {!edit ? (

            <button
              type="button"
              className="edit-btn"
              onClick={() => setEdit(true)}
            >

              <FaEdit />

              Edit Profile

            </button>

          ) : (

            <div className="profile-buttons">

              <button
                type="button"
                className="save-btn"
                onClick={saveProfile}
                disabled={saving}
              >

                <FaSave />

                {saving
                  ? "Saving..."
                  : "Save Profile"}

              </button>


              <button
                type="button"
                className="cancel-btn"
                onClick={cancelEdit}
                disabled={saving}
              >

                Cancel

              </button>

            </div>

          )}

        </div>

      </div>

    </div>

  );
}


export default Profile;