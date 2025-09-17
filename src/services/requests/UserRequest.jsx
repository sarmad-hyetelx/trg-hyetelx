import axiosInstance from 'services/Axios';

export const fetchUsers = async () => {
	try {
		const response = await axiosInstance.get('/users');
		return response.data;
	} catch (error) {
		return { data: null, error };
	}
};
