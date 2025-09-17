import axiosInstance from "services/Axios";

const closerTeam = async () => {
  try {
    const { data } = await axiosInstance.get('ceo/closer-team-stats/');
    return data;
  } catch (error) {
    return null;
  }
};

const cstClientTeam = async () => {
  try {
    const { data } = await axiosInstance.get('ceo/cst-client-stats/');
    return data;
  } catch (error) {
    return null;
  }
};

const employeeStats = async () => {
  try {
    const { data } = await axiosInstance.get('ceo/employee-stats/');
    return data;
  } catch (error) {
    return null;
  }
};

const fronterTeam = async () => {
  try {
    const { data } = await axiosInstance.get('ceo/fronter-team-stats/');
    return data;
  } catch (error) {
    return null;
  }
};

const systemActivites = async () => {
  try {
    const { data } = await axiosInstance.get('ceo/system-activities/');
    return data;
  } catch (error) {
    return null;
  }
};

export {
  closerTeam,
  cstClientTeam,
  employeeStats,
  fronterTeam,
  systemActivites
};
