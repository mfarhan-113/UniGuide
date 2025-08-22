import axios from 'axios';

const API_URL = 'http://localhost:5000/api/programs';

export const getAllPrograms = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error('Error fetching programs:', error);
    throw error;
  }
};

export const getProgramsByUniversity = async (universityId) => {
  try {
    const response = await axios.get(`${API_URL}/university/${universityId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching programs for university ${universityId}:`, error);
    throw error;
  }
};