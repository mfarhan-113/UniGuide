import axios from 'axios';

const API_URL = 'http://localhost:5000/api/universities';

export const getAllUniversities = async () => {
  try {
    const response = await axios.get(API_URL);
    return response.data;
  } catch (error) {
    console.error('Error fetching universities:', error);
    throw error;
  }
};

export const getUniversityById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching university ${id}:`, error);
    throw error;
  }
};