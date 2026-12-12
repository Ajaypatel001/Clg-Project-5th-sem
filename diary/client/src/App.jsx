import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import AddEntryPage from './pages/AddEntryPage';
import MyDiaryPage from './pages/MyDiaryPage';
import Navbar from './components/Navbar';
import PrivateRoute from './utils/privateRoute';

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/add-entry" element={<PrivateRoute><AddEntryPage /></PrivateRoute>} />
        <Route path="/my-diary" element={<PrivateRoute><MyDiaryPage /></PrivateRoute>} />
      </Routes>
    </>
  );
}

export default App;
