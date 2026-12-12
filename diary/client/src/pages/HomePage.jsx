import React, { useEffect, useState } from 'react';
import diaryApi from '../api/diaryApi';

const HomePage = () => {
  const [stats, setStats] = useState({ users: 0, entries: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const totalEntries = await diaryApi.getTotalEntries(); // Assuming an endpoint for total stats
        setStats({ ...stats, entries: totalEntries });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="container text-center my-5">
      <h1>Welcome to Your Personal Diary</h1>
      <p className="mt-3">Your thoughts, your memories, in one place.</p>
      <div className="mt-4">
        <p><strong>Registered Users:</strong> {stats.users}</p>
        <p><strong>Total Diary Entries:</strong> {stats.entries}</p>
      </div>
    </div>
  );
};

export default HomePage;
