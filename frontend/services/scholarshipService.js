import axios from 'axios';

const API_URL = 'http://localhost:5000/api/scholarships';

export const getAllScholarships = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error('Error fetching scholarships:', error);
    throw error;
  }
};

export const getScholarshipsByUniversity = async (universityId) => {
  try {
    const response = await axios.get(`${API_URL}/university/${universityId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching scholarships for university ${universityId}:`, error);
    throw error;
  }
};