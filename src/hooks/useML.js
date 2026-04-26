import { useState } from 'react';
import { predictComplaint } from '../utils/mlApi';

export const useML = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyze = async (text) => {
    setLoading(true);
    setError(null);
    try {
      const result = await predictComplaint(text);
      return result;
    } catch (err) {
      setError(err.message || 'Analysis failed');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { analyze, loading, error };
};
