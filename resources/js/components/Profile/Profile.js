import React, { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "../../context/UserContext";

const Profile = () => {
	const [user, setUser] = useState(null);
	const userCtx = useUser();
	const [profile, setProfile] = useState({ name: "", email: "" });
	const [passwords, setPasswords] = useState({
		current_password: "",
		new_password: "",
		new_password_confirmation: "",
	});
	const [message, setMessage] = useState("");
	const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

	useEffect(() => {
		axios.get("/me", { headers }).then((res) => {
			setUser(res.data);
			setProfile({ name: res.data.name, email: res.data.email });
		});
	}, []);

	const updateProfile = async (e) => {
		e.preventDefault();
		setMessage("");
			try {
				// Only send name to avoid changing other fields inadvertently
				const res = await axios.put("/profile", { name: profile.name }, { headers });
				setMessage("✅ " + res.data.message);
						// Update global user context so sidebar/header reflects new name immediately
						if (userCtx?.setUser) {
							userCtx.setUser({ ...(userCtx.user || {}), name: profile.name, email: profile.email });
						}
		} catch {
			setMessage("❌ Failed to update profile.");
		}
	};

	const changePassword = async (e) => {
		e.preventDefault();
		setMessage("");
		try {
			const res = await axios.post("/change-password", passwords, { headers });
			setMessage("✅ " + res.data.message);
			setPasswords({ current_password: "", new_password: "", new_password_confirmation: "" });
		} catch (err) {
			setMessage("❌ " + (err.response?.data?.message || "Failed to change password."));
		}
	};

	if (!user) return <p>Loading...</p>;

	return (
		<div className="bg-white p-4 rounded shadow">
			<h2>My Profile</h2>
			{message && <div className="alert alert-info mt-2">{message}</div>}

			<div className="row mt-3">
				<div className="col-md-6">
					<h5>👤 Update Profile</h5>
					<form onSubmit={updateProfile}>
						<div className="mb-3">
							<label>Name</label>
							<input
								className="form-control"
								name="name"
								value={profile.name}
								onChange={(e) => setProfile({ ...profile, name: e.target.value })}
								required
							/>
						</div>
						<div className="mb-3">
							<label>Email</label>
							<input
								className="form-control"
								type="email"
								name="email"
								value={profile.email}
								readOnly
							/>
						</div>
						<button className="btn btn-primary">Update Profile</button>
					</form>
				</div>

				<div className="col-md-6">
					<h5>🔒 Change Password</h5>
					<form onSubmit={changePassword}>
						<div className="mb-3">
							<label>Current Password</label>
							<input
								className="form-control"
								type="password"
								name="current_password"
								value={passwords.current_password}
								onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
								required
							/>
						</div>
						<div className="mb-3">
							<label>New Password</label>
							<input
								className="form-control"
								type="password"
								name="new_password"
								value={passwords.new_password}
								onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
								required
							/>
						</div>
						<div className="mb-3">
							<label>Confirm New Password</label>
							<input
								className="form-control"
								type="password"
								name="new_password_confirmation"
								value={passwords.new_password_confirmation}
								onChange={(e) => setPasswords({ ...passwords, new_password_confirmation: e.target.value })}
								required
							/>
						</div>
						<button className="btn btn-success">Change Password</button>
					</form>
				</div>
			</div>
		</div>
	);
};

export default Profile;
