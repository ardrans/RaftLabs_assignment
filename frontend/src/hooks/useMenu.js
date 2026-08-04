import { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

/**
 * Fetches all available menu items from the API.
 * Cancels the request if the component unmounts.
 */
export function useMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchMenu = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axiosClient.get('/menu', { signal: controller.signal });
        setMenuItems(res.data.data);
      } catch (err) {
        if (err.code !== 'ERR_CANCELED') {
          setError(err.message || 'Failed to load menu. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();

    return () => controller.abort();
  }, []);

  return { menuItems, loading, error };
}
