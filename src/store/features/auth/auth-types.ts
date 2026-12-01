/** Request bodies for auth endpoints (API_WEBSITE.md §2). */

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type EmailRequest = {
  email: string;
};

export type VerifyEmailRequest = {
  email: string;
  /** 6-digit code, sent as a number. */
  verifyCode: number;
};

export type VerifyResetOtpRequest = {
  email: string;
  /** 6-digit code, sent as a number. */
  resetCode: number;
};

export type ChangePasswordRequest = {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
};

export type ResetPasswordRequest = {
  email: string;
  password: string;
  confirmPassword: string;
};
