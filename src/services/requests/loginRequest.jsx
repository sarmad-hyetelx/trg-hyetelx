import axiosInstance from "services/Axios";

const loginRequest = async (email, password) => {
  try {

    const result = await axiosInstance.post(
      "auth/login/",
      {
        personal_email: email,
        password,
      });
    return result.data;
  } catch (error) {
    throw error;
  }
};

const forgotPassword = async (email) => {
  try {
    const result = await axiosInstance.post(
      "auth/forgot-password/",
      {
        personal_email: email,
      });
    return result.data;
  } catch (error) {
    throw error;
  }
}

const resetPasswordRequest = async (token, newPassword) => {
  try {
    const result = await axiosInstance.post(
      "auth/reset-password/",
      {
        token,
        new_password: newPassword,
      });
    return result.data;
  } catch (error) {
    throw error;
  }
}

export { loginRequest, forgotPassword, resetPasswordRequest };
