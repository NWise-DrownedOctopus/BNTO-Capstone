const API_URL = (import.meta.env.VITE_API_URL as string | undefined)
  ?.trim()
  .replace(/\/+$/, "");

export interface AuthRequest {
  email: string;
  password: string;
}

export type RegisterRequest = AuthRequest & {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  mobileNumber: string;
  homeAddress: string;
};

export interface RegisterResponse {
  id: number;
  email: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

function getApiUrl(): string {
  if (!API_URL) {
    throw new Error(
      "The API URL is not configured. Please check your VITE_API_URL environment variable.",
    );
  }

  return API_URL;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function getApiError(
  response: Response,
  fallback: string,
): Promise<AuthApiError> {
  let message = `${fallback} (HTTP ${response.status})`;
  const fieldErrors: Record<string, string> = {};

  try {
    const data: unknown = await response.json();

    if (isRecord(data)) {
      for (const key of ["message", "error", "detail"]) {
        const value = data[key];

        if (typeof value === "string" && value.trim()) {
          message = value.trim().slice(0, 500);
          break;
        }
      }

      if (isRecord(data.fieldErrors)) {
        for (const [field, value] of Object.entries(data.fieldErrors)) {
          if (typeof value === "string" && value.trim()) {
            fieldErrors[field] = value.trim().slice(0, 500);
          }
        }
      }
    }
  } catch {
    // Retain the fallback if the response is not valid JSON.
  }

  if (response.status >= 500) {
    return new AuthApiError(
      "The banking server encountered an error. Please try again later.",
      response.status,
    );
  }

  return new AuthApiError(
    message,
    response.status,
    fieldErrors,
  );
}

async function postAuthRequest(
  endpoint: "register" | "login",
  credentials: AuthRequest | RegisterRequest,
): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(`${getApiUrl()}/api/auth/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(credentials),
    });
  } catch {
    throw new Error(
      "Unable to connect to the server. Check your connection and try again.",
    );
  }

  const fallback =
    endpoint === "register" ? "Registration failed" : "Login failed";

  if (!response.ok) {
    throw await getApiError(response, fallback);
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      "The server returned an invalid response. Please try again.",
    );
  }

  if (!isRecord(data)) {
    throw new Error("The server returned an unexpected response.");
  }

  return data;
}

export async function registerUser(
  credentials: RegisterRequest,
): Promise<RegisterResponse> {
  const data = await postAuthRequest("register", credentials);

  if (
    !isRecord(data) ||
    typeof data.id !== "number" ||
    !Number.isSafeInteger(data.id) ||
    data.id <= 0 ||
    typeof data.email !== "string"
  ) {
    throw new Error(
      "Registration succeeded, but the server returned an invalid account response.",
    );
  }

  return { id: data.id, email: data.email };
}

export async function loginUser(
  credentials: AuthRequest,
): Promise<LoginResponse> {
  const data = await postAuthRequest("login", credentials);

  if (
    !isRecord(data) ||
    typeof data.token !== "string" ||
    !data.token.trim() ||
    data.tokenType !== "Bearer" ||
    typeof data.expiresIn !== "number" ||
    !Number.isFinite(data.expiresIn) ||
    data.expiresIn <= 0
  ) {
    throw new Error(
      "Login failed because the server returned an invalid authentication response.",
    );
  }

  // The backend returns "token"; the frontend exposes it as "accessToken".
  return {
    accessToken: data.token,
    tokenType: data.tokenType,
    expiresIn: data.expiresIn,
  };
}