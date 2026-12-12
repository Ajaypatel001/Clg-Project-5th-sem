import React from 'react';

const DiaryEntry = ({ entry }) => {
  return (
    <div className="card mb-3">
      <div className="card-header">
        <h5 className="card-title">{entry.title}</h5>
        <small className="text-muted">{new Date(entry.entry_date).toLocaleDateString()}</small>
      </div>
      <div className="card-body">
        <p className="card-text">{entry.description}</p>
      </div>
    </div>
  );
};

export default DiaryEntry;
