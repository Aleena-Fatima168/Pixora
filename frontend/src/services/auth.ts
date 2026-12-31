
import axios from "axios";

const API_URL = "http://localhost:5000/api";

export interface AuthResponse {
  message: string;
  token?: string;
  user?: {
    id: string;
    name?: string;
    email: string;
  };
}

export const signupUser = async (
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> => {
  const response = await axios.post<AuthResponse>(
    `${API_URL}/auth/signup`,
    { name, email, password }
  );

  return response.data;
};

export const loginUser = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  const response = await axios.post<AuthResponse>(
    `${API_URL}/auth/login`,
    { email, password }
  );

  return response.data;
};
