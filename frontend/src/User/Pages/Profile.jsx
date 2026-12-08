
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import styles from "../Styles/Profile.module.css";
import { useNavigate } from "react-router-dom";

const profileSchema = z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email"),
    phone: z.string().optional(),
    address: z.string().min(1, "Address is required"),
});

const DEFAULT_PROFILE_PIC = "/images/default-avatar.jpg";

export default function Profile() {
    const [editMode, setEditMode] = useState(false);
    const [profilePic, setProfilePic] = useState(DEFAULT_PROFILE_PIC);
    const [originalProfilePic, setOriginalProfilePic] = useState(DEFAULT_PROFILE_PIC);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [saving, setSaving] = useState(false);

    const nav = useNavigate();
    const token = localStorage.getItem("token");

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        resolver: zodResolver(profileSchema),
    });

    // --------------------
    // FETCH USER DATA
    // --------------------
    useEffect(() => {
        const fetchUser = async () => {
            try {
                if (!token) {
                    nav("/login");
                    return;
                }

                const res = await axios.get(
                    "https://timeless-backend.vercel.app/user/me",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const user = res.data.user;

                setUserData(user);

                reset({
                    firstName: user.fName || "",
                    lastName: user.lName || "",
                    email: user.email || "",
                    phone: user.phone || "",
                    address: user.address || "",
                });

                const image = user.profilePhoto || DEFAULT_PROFILE_PIC;

                setProfilePic(image);
                setOriginalProfilePic(image);

            } catch (err) {
                console.error("Error fetching profile:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [token, reset, nav]);

    // --------------------
    // HANDLE PROFILE IMAGE
    // --------------------
    const handleProfilePicChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            return;
        }

        if (file.size > 4 * 1024 * 1024) {
            alert("Image size must be less than 4MB.");
            return;
        }

        setSelectedFile(file);

        const previewUrl = URL.createObjectURL(file);
        setProfilePic(previewUrl);
    };

    // --------------------
    // HANDLE FORM SUBMIT
    // --------------------
    const onSubmit = async (data) => {
        try {
            if (!token) {
                nav("/login");
                return;
            }

            setSaving(true);

            const formData = new FormData();

            formData.append("fName", data.firstName);
            formData.append("lName", data.lastName);
            formData.append("email", data.email);
            formData.append("phone", data.phone || "");
            formData.append("address", data.address);

            // Upload only if a new image was selected
            if (selectedFile) {
                formData.append("profilePhoto", selectedFile);
            }

            const res = await axios.put(
                "https://timeless-backend.vercel.app/user/update",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const updatedUser = res.data.user;

            setUserData(updatedUser);

            // Use the complete Blob URL directly
            const updatedImage =
                updatedUser.profilePhoto || profilePic;

            setProfilePic(updatedImage);
            setOriginalProfilePic(updatedImage);
            setSelectedFile(null);

            alert("Profile updated successfully!");
            setEditMode(false);

        } catch (err) {
            console.error(
                "Profile update error:",
                err.response?.data || err
            );

            alert("Failed to update profile.");

        } finally {
            setSaving(false);
        }
    };

    // --------------------
    // CANCEL EDITING
    // --------------------
    const handleCancel = () => {
        setProfilePic(originalProfilePic);
        setSelectedFile(null);

        reset({
            firstName: userData?.fName || "",
            lastName: userData?.lName || "",
            email: userData?.email || "",
            phone: userData?.phone || "",
            address: userData?.address || "",
        });

        setEditMode(false);
    };

    // --------------------
    // DELETE PROFILE
    // --------------------
    const handleDeleteProfile = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete your profile? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            await axios.delete(
                "https://timeless-backend.vercel.app/user/delete",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            alert("Profile deleted successfully!");

            localStorage.removeItem("token");
            setUserData(null);
            setProfilePic(DEFAULT_PROFILE_PIC);

            nav("/login");

        } catch (err) {
            console.error("Profile deletion error:", err);
            alert("Failed to delete profile.");
        }
    };

    if (loading) {
        return (
            <p style={{ textAlign: "center", marginTop: "100px" }}>
                Loading...
            </p>
        );
    }

    if (!userData) {
        return (
            <>
                <Navbar />
                <div className={styles.profilePage}>
                    <p>Unable to load your profile.</p>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />

            <div className={styles.profilePage}>
                <div className={styles.profileCard}>

                    {/* LEFT COLUMN: PROFILE PICTURE */}
                    <div className={styles.leftColumn}>
                        <div className={styles.profilePicWrapper}>
                            <img
                                src={profilePic}
                                alt="Profile"
                                className={styles.profilePic}
                                onError={() =>
                                    console.error(
                                        "Failed to load profile image:",
                                        profilePic
                                    )
                                }
                            />

                            {editMode && (
                                <label className={styles.changePicBtn}>
                                    <span role="img" aria-label="camera">
                                        📷
                                    </span>

                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleProfilePicChange}
                                        hidden
                                    />
                                </label>
                            )}
                        </div>

                        <button
                            className={styles.deleteBtn}
                            onClick={handleDeleteProfile}
                        >
                            Delete Profile
                        </button>
                    </div>

                    {/* RIGHT COLUMN: INFORMATION */}
                    <div className={styles.rightColumn}>
                        <h2>My Profile</h2>

                        <p>
                            Manage your personal information and account settings.
                        </p>

                        {editMode ? (
                            <form
                                onSubmit={handleSubmit(onSubmit)}
                                className={styles.infoForm}
                            >
                                <div className={styles.formRow}>
                                    <label>First Name:</label>
                                    <input {...register("firstName")} />

                                    {errors.firstName && (
                                        <span className={styles.error}>
                                            {errors.firstName.message}
                                        </span>
                                    )}
                                </div>

                                <div className={styles.formRow}>
                                    <label>Last Name:</label>
                                    <input {...register("lastName")} />

                                    {errors.lastName && (
                                        <span className={styles.error}>
                                            {errors.lastName.message}
                                        </span>
                                    )}
                                </div>

                                <div className={styles.formRow}>
                                    <label>Email:</label>
                                    <input {...register("email")} />

                                    {errors.email && (
                                        <span className={styles.error}>
                                            {errors.email.message}
                                        </span>
                                    )}
                                </div>

                                <div className={styles.formRow}>
                                    <label>Phone:</label>
                                    <input {...register("phone")} />
                                </div>

                                <div className={styles.formRow}>
                                    <label>Address:</label>
                                    <input {...register("address")} />

                                    {errors.address && (
                                        <span className={styles.error}>
                                            {errors.address.message}
                                        </span>
                                    )}
                                </div>

                                <div className={styles.buttonRow}>
                                    <button
                                        type="submit"
                                        className={styles.saveBtn}
                                        disabled={saving}
                                    >
                                        {saving ? "Saving..." : "Save"}
                                    </button>

                                    <button
                                        type="button"
                                        className={styles.cancelBtn}
                                        onClick={handleCancel}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className={styles.infoDisplay}>
                                <div className={styles.displayRow}>
                                    <span className={styles.label}>
                                        First Name:
                                    </span>
                                    <span>{userData.fName}</span>
                                </div>

                                <div className={styles.displayRow}>
                                    <span className={styles.label}>
                                        Last Name:
                                    </span>
                                    <span>{userData.lName}</span>
                                </div>

                                <div className={styles.displayRow}>
                                    <span className={styles.label}>
                                        Email:
                                    </span>
                                    <span>{userData.email}</span>
                                </div>

                                <div className={styles.displayRow}>
                                    <span className={styles.label}>
                                        Phone:
                                    </span>
                                    <span>{userData.phone}</span>
                                </div>

                                <div className={styles.displayRow}>
                                    <span className={styles.label}>
                                        Address:
                                    </span>
                                    <span>{userData.address}</span>
                                </div>

                                <div className={styles.buttonRow}>
                                    <button
                                        className={styles.editBtn}
                                        onClick={() => setEditMode(true)}
                                    >
                                        Edit Profile
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </>
    );
}
