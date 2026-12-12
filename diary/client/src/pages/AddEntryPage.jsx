import React, { useState, useContext } from 'react';
import diaryApi from '../api/diaryApi';
import { AuthContext } from '../context/AuthContext';

const AddEntryPage = () => {
  const { user } = useContext(AuthContext);
  const [form, setForm] = useState({ entryDate: '', title: '', description: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await diaryApi.createEntry(form, user.token);
      alert('Entry added successfully!');
    } catch (error) {
      console.error('Failed to add entry:', error.response?.data?.error || error.message);
    }
  };

  return (
    <div className="container my-5">
      <h2>Add Entry</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Date</label>
          <input
            type="date"
            className="form-control"
            value={form.entryDate}
            onChange={(e) => setForm({ ...form, entryDate: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label>Title</label>
          <input
            type="text"
            className="form-control"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label>Description</label>
          <textarea
            className="form-control"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          ></textarea>
        </div>
        <button type="submit" className="btn btn-primary">Add Entry</button>
      </form>
    </div>
  );
};

export default AddEntryPage;
