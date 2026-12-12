import React, { useContext, useState } from 'react';
import authApi from '../api/authApi';
import { AuthContext } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, login } = useContext(AuthContext);
  const [form, setForm] = useState({ name: user.name, email: user.email, password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedUser = await authApi.updateProfile(form, user.token);
      login({ ...user, ...updatedUser });
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error.response?.data?.error || error.message);
    }
  };

  return (
    <div className="container my-5">
      <h2>Profile</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Name</label>
          <input
            type="text"
            className="form-control"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label>Email</label>
          <input
            type="email"
            className="form-control"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label>Password</label>
          <input
            type="password"
            className="form-control"
            placeholder="Leave blank to keep current password"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button type="submit" className="btn btn-primary">Update Profile</button>
      </form>
    </div>
  );
};

export default ProfilePage;
