// Format a date string into a readable format (e.g., "January 1, 2025")
export const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  
  // Store user data in localStorage
  export const saveUserToLocalStorage = (user) => {
    localStorage.setItem('user', JSON.stringify(user));
  };
  
  // Retrieve user data from localStorage
  export const getUserFromLocalStorage = () => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  };
  
  // Remove user data from localStorage
  export const clearUserFromLocalStorage = () => {
    localStorage.removeItem('user');
  };
  
  // Capitalize the first letter of a string
  export const capitalize = (text) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  