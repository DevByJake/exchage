import type { ApiEnvelope, SessionToken } from "@/store/api/api-types";
import { baseApi, unwrapEnvelope } from "@/store/api/base-api";
import { AUTH_BFF_BASE } from "@/store/api/session-refresh";
import type { Profile } from "../user/user-types";
import { sessionEnded, sessionStarted } from "./auth-slice";
import type {
  ChangePasswordRequest,
  EmailRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
  VerifyResetOtpRequest,
} from "./auth-types";

const publicEndpoint = { skipReauth: true } as const;

/** Resolves to the issued access token, or null if the call failed (the component shows the error). */
async function issuedToken(queryFulfilled: Promise<{ data: SessionToken }>): Promise<string | null> {
  try {
    return (await queryFulfilled).data.accessToken;
  } catch {
    return null;
  }
}

/** Auth endpoints (API_WEBSITE.md §2). Token-issuing calls go through our BFF (MASTER.md §4c). */
export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<SessionToken, LoginRequest>({
      query: (body) => ({ url: `${AUTH_BFF_BASE}/login`, method: "POST", body }),
      transformResponse: unwrapEnvelope<SessionToken>,
      extraOptions: publicEndpoint,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const token = await issuedToken(queryFulfilled);
        if (token) dispatch(sessionStarted(token));
      },
      invalidatesTags: ["Me"],
    }),

    register: build.mutation<Profile, RegisterRequest>({
      query: (body) => ({ url: "/user/register-user", method: "POST", body }),
      transformResponse: unwrapEnvelope<Profile>,
      extraOptions: publicEndpoint,
    }),

    verifyEmail: build.mutation<SessionToken, VerifyEmailRequest>({
      query: (body) => ({ url: `${AUTH_BFF_BASE}/verify-email`, method: "POST", body }),
      transformResponse: unwrapEnvelope<SessionToken>,
      extraOptions: publicEndpoint,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const token = await issuedToken(queryFulfilled);
        if (token) dispatch(sessionStarted(token));
      },
      invalidatesTags: ["Me"],
    }),

    resendVerifyCode: build.mutation<null, EmailRequest>({
      query: (body) => ({ url: "/user/resend-verify-code", method: "POST", body }),
      transformResponse: (r: ApiEnvelope<null>) => r.data,
      extraOptions: publicEndpoint,
    }),

    forgotPassword: build.mutation<null, EmailRequest>({
      query: (body) => ({ url: "/auth/forget-password", method: "POST", body }),
      transformResponse: (r: ApiEnvelope<null>) => r.data,
      extraOptions: publicEndpoint,
    }),

    resendResetCode: build.mutation<null, EmailRequest>({
      query: (body) => ({ url: "/auth/resend-reset-code", method: "POST", body }),
      transformResponse: (r: ApiEnvelope<null>) => r.data,
      extraOptions: publicEndpoint,
    }),

    verifyResetOtp: build.mutation<null, VerifyResetOtpRequest>({
      query: (body) => ({ url: "/auth/verify-reset-otp", method: "POST", body }),
      transformResponse: (r: ApiEnvelope<null>) => r.data,
      extraOptions: publicEndpoint,
    }),

    resetPassword: build.mutation<SessionToken, ResetPasswordRequest>({
      query: (body) => ({ url: `${AUTH_BFF_BASE}/reset-password`, method: "POST", body }),
      transformResponse: unwrapEnvelope<SessionToken>,
      extraOptions: publicEndpoint,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const token = await issuedToken(queryFulfilled);
        if (token) dispatch(sessionStarted(token));
      },
      invalidatesTags: ["Me"],
    }),

    /** Rotates the session: old tokens stop working, the BFF stores the new refresh token. */
    changePassword: build.mutation<SessionToken, ChangePasswordRequest>({
      query: (body) => ({ url: `${AUTH_BFF_BASE}/change-password`, method: "POST", body }),
      transformResponse: unwrapEnvelope<SessionToken>,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        const token = await issuedToken(queryFulfilled);
        if (token) dispatch(sessionStarted(token));
      },
    }),

    logout: build.mutation<null, void>({
      query: () => ({ url: `${AUTH_BFF_BASE}/logout`, method: "POST" }),
      transformResponse: (r: ApiEnvelope<null>) => r.data,
      extraOptions: publicEndpoint,
      // Always end the session locally and drop every cached response, even if the call fails.
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(sessionEnded());
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useVerifyEmailMutation,
  useResendVerifyCodeMutation,
  useForgotPasswordMutation,
  useResendResetCodeMutation,
  useVerifyResetOtpMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useLogoutMutation,
} = authApi;
