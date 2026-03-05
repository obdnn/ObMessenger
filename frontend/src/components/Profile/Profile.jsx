import './Profile.css';
import Button from "../Button/Button.jsx";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function Profile() {
    const [avatar, setAvatar] = useState(null);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [errorN, setErrorN] = useState(false);
    const [errorEmail, setErrorEmail] = useState(false);
    const [errorPhone, setErrorPhone] = useState(false);
    const [friendsCount, setFriendsCount] = useState(0);
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("")
    const [twoFA, setTwoFA] = useState(false);
    const navigate = useNavigate();
    const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    useEffect(() => {
        getUserData();
    }, []);

    const getUserData = async () => {
        try {
            const res = await api.get("/user/current_user/");
            const f_count = await api.get("/friends/count/");
            setName(res.data.username);
            setEmail(res.data.email);
            setPhone(res.data.phone);
            setAvatar(res.data.avatar);
            setFriendsCount(f_count.data.friends_count)
        } catch (error) {
            console.error("Failed to load user data:", error);
        }
    }

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('username', name);

            if (email && email.trim()) formData.append('email', email);
            if (phone && phone.trim()) formData.append('phone', phone);

            if (avatar && typeof avatar !== 'string') formData.append('avatar', avatar);

            const res = await api.put("/user/update/", formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Successfully updated profile");
            setName(res.data.username);
            setEmail(res.data.email || "");
            setPhone(res.data.phone || "");
            if (res.data.avatar) setAvatar(res.data.avatar);
        } catch (error) {
            console.error("Failed to update profile:", error);
            console.error("Error details:", error.response?.data);
            alert(`Failed to update profile: ${error.response?.data?.detail || error.message}`);
        }
    };
    const handleReset = async () => {
        try {
            const res = await api.get("/user/current_user/");
            setName(res.data.username);
            setEmail(res.data.email);
            setPhone(res.data.phone);
            setAvatar(res.data.avatar);
        } catch (error) {
            console.error("Failed to reset profile:", error);
            alert("Failed to reset profile");
        }
    };

    const handleChangePassword = async () => {
        if (newPassword === oldPassword) {
            alert("New password must differ from old one");
            return;
        }
        if (newPassword !== confirmPassword) {
            alert("Passwords do not match");
            return;
        }
        try {
            await api.post("/user/change_password/", {
                old_password: oldPassword,
                new_password: newPassword,
            });
            alert("Password changed successfully");
            setShowChangePasswordModal(false);
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error) {
            const msg = error.response?.data?.message || "Failed to change password";
            alert(msg);
        }
    }

    const handleDeleteProfile = async () => {
        try {
            await api.delete("/user/delete/");
            localStorage.clear();
            navigate("/login");
        } catch (error) {
            console.error(error);
            alert("Failed to delete profile");
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate("/login");
    };

    return (
        <section className="profile-section">
            <div className="friends-badge">
                Friends: {friendsCount}
            </div>
            <h3>My Profile</h3>

            <form className="profile-form" onSubmit={handleSave}>

                <label>Avatar</label>
                <div className="avatar-container">
                    {avatar ? (
                        <img
                            src={typeof avatar === 'string' ? avatar : URL.createObjectURL(avatar)}
                            alt="Avatar preview"
                            className="avatar-preview"
                        />
                    ) : (
                        <div className="avatar-placeholder">No image</div>
                    )}
                    <label htmlFor="avatar" className="avatar-button">
                        Choose File
                    </label>
                    <input
                        type="file"
                        id="avatar"
                        accept="image/*"
                        onChange={(img) => setAvatar(img.target.files[0])}
                    />
                </div>

                <label htmlFor="name">Name</label>
                <input
                    type="text"
                    id="name"
                    className="profile-input"
                    value={name}
                    style={{border: errorN ? '1px solid red' : null}}
                    onChange={(e) => {
                        setName(e.target.value);
                        setErrorN(e.target.value.trim().length === 0);
                    }}
                    placeholder="Enter your name"
                />

                <label htmlFor="email">Email</label>
                <input
                    type="email"
                    id="email"
                    className="profile-input"
                    value={email}
                    style={{border: errorEmail ? '1px solid red' : null}}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setErrorEmail(e.target.value.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value));
                    }}
                    placeholder="Enter email or leave empty"
                />

                <label htmlFor="phone">Phone</label>
                <input
                    type="tel"
                    id="phone"
                    className="profile-input"
                    value={phone}
                    style={{border: errorPhone ? '1px solid red' : null}}
                    onChange={(e) => {
                        setPhone(e.target.value);
                        setErrorPhone(e.target.value.length > 0 && !/^\+?[\d\s\-\(\)]{0,20}$/.test(e.target.value));
                    }}
                    placeholder="Enter phone or leave empty"
                />

                <div className="security-section">
                    <h4 className="security-title">Security</h4>
                    <div className="security-body">
                        <Button
                            variant="action"
                            type="button"
                            onClick={() => setShowChangePasswordModal(true)}
                        >
                            Change Password
                        </Button>
                        <label className="checkbox-container">
                            <input
                                type="checkbox"
                                checked={twoFA}
                                onChange={(e) => setTwoFA(e.target.checked)}
                            />
                            Two-Factor Authentication (2FA)
                        </label>
                    </div>
                </div>

                <div className="profile-actions">
                    <Button variant="action" type="submit" disabled={errorN || errorPhone || errorEmail}>
                        Save changes
                    </Button>
                    <Button variant="action" type="button" onClick={handleReset}>
                        Reset
                    </Button>
                    <Button variant="danger" type="button" onClick={() => setShowDeleteModal(true)}>
                        Delete Profile
                    </Button>
                    <Button variant="danger" type="button" onClick={handleLogout}>
                        Logout
                    </Button>
                </div>
            </form>

            {showDeleteModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Delete Profile</h3>
                        <p>
                            Are you sure you want to permanently delete your profile?
                            This action cannot be undone.
                        </p>
                        <div className="modal-actions">
                            <Button variant="action" type="button" onClick={() => setShowDeleteModal(false)}>
                                Cancel
                            </Button>
                            <Button variant="danger" type="button" onClick={handleDeleteProfile}>
                                Delete
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {showChangePasswordModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Change Password</h3>
                        <input
                            type="password"
                            className="profile-input"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                            placeholder="Current password"
                        />
                        <input
                            type="password"
                            className="profile-input"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password"
                        />
                        <input
                            type="password"
                            className="profile-input"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm new password"
                        />
                        <div className="modal-actions">
                            <Button variant="danger" type="button" onClick={() => setShowChangePasswordModal(false)}>
                                Cancel
                            </Button>
                            <Button variant="action" type="button" onClick={handleChangePassword}>
                                Confirm
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}