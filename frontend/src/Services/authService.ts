import api from "./api";

export const registerUser = async (data: any) => {
  const response = await api.post("/Auth/Register", data);
  return response.data;
};

export const verifySetup = async (data: any) => {
  const response = await api.post("/Auth/VerifySetup", data);
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post("/Auth/Logout");
  return response.data;
};
