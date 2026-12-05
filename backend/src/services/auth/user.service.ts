
import { randomUUID } from "crypto";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

// Temporary storage until DynamoDB integration
const users: User[] = [];

// Create new user
export const createUser = async (
  name: string,
  email: string,
  passwordHash: string
): Promise<User> => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = users.find(
    (user) => user.email === normalizedEmail
  );

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const newUser: User = {
    id: randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);

  return newUser;
};

// Find user by email
export const findUserByEmail = async (
  email: string
): Promise<User | null> => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = users.find(
    (user) => user.email === normalizedEmail
  );

  return user ?? null;
};
