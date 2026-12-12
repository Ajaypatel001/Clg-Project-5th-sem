import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import diaryApi from '../api/diaryApi';
import DiaryEntry from '../components/DiaryEntry';
import Loader from '../components/Loader';

const MyDiaryPage = () => {
  const { user } = useContext(AuthContext);
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const data = await diaryApi.getMyDiaryEntries(user.token);
        setEntries(data);
      } catch (error) {
        console.error('Failed to fetch entries:', error.response?.data?.error || error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEntries();
  }, [user]);

  if (isLoading) return <Loader />;

  return (
    <div className="container my-5">
      <h2>My Diary</h2>
      {entries.length > 0 ? (
        entries.map((entry) => <DiaryEntry key={entry.id} entry={entry} />)
      ) : (
        <p>No entries found. Start by adding one!</p>
      )}
    </div>
  );
};

export default MyDiaryPage;
