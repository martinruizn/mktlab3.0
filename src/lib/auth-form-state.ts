export type AuthFormState = {
  status: "idle" | "error" | "confirm-email";
  message: string | null;
};

export const initialAuthFormState: AuthFormState = {
  status: "idle",
  message: null,
};
