import { jwtDecode } from 'jwt-decode'; // ✅ named import

export const isTokenValid = () => {
  const token = localStorage.getItem('token');
  if (!token) return false;

  try {
    const decoded = jwtDecode(token); // ✅ use named function
    const currentTime = Date.now() / 1000;
    return decoded.exp > currentTime;
  } catch (err) {
    return false;
  }
};

export const logout = () => {
  localStorage.removeItem('token');
};
