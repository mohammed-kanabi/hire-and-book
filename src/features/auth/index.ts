/**
 * Auth feature — public surface.
 *
 * Always import from `@/features/auth`, never from internal paths
 * (`@/features/auth/components/...`). The barrel is the contract.
 */
export { LoginPage } from "./components/LoginPage";
export { RegisterPage } from "./components/RegisterPage";
export { ForgotPasswordPage } from "./components/ForgotPasswordPage";
export { ResetPasswordPage } from "./components/ResetPasswordPage";
export { VerifyEmailPage } from "./components/VerifyEmailPage";
export type { VerifyEmailPageProps } from "./components/VerifyEmailPage";

// Re-export auth context + hook so consumers can migrate to a single import path.
export { AuthProvider, AuthContext } from "@/context/AuthContext";
export type { AuthContextValue } from "@/context/AuthContext";
export { useAuth } from "@/hooks/useAuth";
