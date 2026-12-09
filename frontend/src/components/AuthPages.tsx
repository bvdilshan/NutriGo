import React, { useState } from 'react';
import { ArrowLeft, ChevronRight, Eye, EyeOff, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthMode } from '../types';

interface AuthPagesProps {
  mode: AuthMode;
  onChangeMode: (mode: AuthMode) => void;
  onNavigateHome: () => void;
  onSignIn: (payload: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => Promise<void>;
  onRegister: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<void>;
}

export const AuthPages: React.FC<AuthPagesProps> = ({
  mode,
  onChangeMode,
  onNavigateHome,
  onSignIn,
  onRegister,
}) => {
  // Sign In state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Sign Up state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Shared async status
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setErrorMessage(null);
    onChangeMode(nextMode);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);
    try {
      await onSignIn({
        email: loginEmail.trim(),
        password: loginPassword,
        rememberMe,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please check your email and password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (signupPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }
    if (signupPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!acceptTerms) {
      setErrorMessage('Please accept the Terms & Conditions to continue.');
      return;
    }

    setSubmitting(true);
    try {
      await onRegister({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: signupEmail.trim(),
        password: signupPassword,
        phone: signupPhone.trim() || undefined,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to create account right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const pageTitle =
    mode === 'signin'
      ? 'Sign In'
      : mode === 'signup'
      ? 'Create Account'
      : 'Password Help';

  return (
    <main>
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#E6E6E6] bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-2 text-xs text-[#666666]">
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-[#00B207] transition-colors"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>Account</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#00B207] font-medium">{pageTitle}</span>
        </div>
      </div>

      {/* Centered Auth Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-20 flex justify-center">
        <div className="w-full max-w-md bg-white border border-[#E6E6E6] rounded-xl shadow-[0_12px_32px_rgba(0,0,0,0.04)] p-6 sm:p-8 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {mode === 'signin' && (
                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div className="text-center">
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
                      Sign In
                    </h1>
                    <p className="text-sm text-[#666666] mt-1">
                      Access your Stayhe deliveries, saved meals, and order history
                    </p>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="text-xs font-medium text-[#B42318] bg-[#FDECEC] border border-[#FECDCA] rounded-md px-3.5 py-2.5"
                    >
                      {errorMessage}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="signin-email"
                        className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="signin-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signin-password"
                        className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="signin-password"
                          type={showLoginPassword ? 'text' : 'password'}
                          required
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword((prev) => !prev)}
                          aria-label={
                            showLoginPassword ? 'Hide password' : 'Show password'
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#1A1A1A]"
                        >
                          {showLoginPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label className="inline-flex items-center gap-2 text-[#666666] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="accent-[#00B207] w-4 h-4 rounded"
                      />
                      <span>Remember me</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-[#666666] hover:text-[#00B207] font-medium transition-colors"
                    >
                      Forgot Password
                    </button>
                  </div>

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.98 }}
                    disabled={submitting}
                    className="w-full py-3 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:opacity-60 text-white text-sm font-semibold transition-colors min-h-[44px]"
                  >
                    {submitting ? 'Signing In...' : 'Login'}
                  </motion.button>

                  <p className="text-center text-sm text-[#666666] pt-1">
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-semibold text-[#1A1A1A] hover:text-[#00B207] transition-colors"
                    >
                      Register
                    </button>
                  </p>
                </form>
              )}

              {mode === 'signup' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-5">
                  <div className="text-center">
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
                      Create Account
                    </h1>
                    <p className="text-sm text-[#666666] mt-1">
                      Join Stayhe for fresh organic meals and weekly produce boxes
                    </p>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="text-xs font-medium text-[#B42318] bg-[#FDECEC] border border-[#FECDCA] rounded-md px-3.5 py-2.5"
                    >
                      {errorMessage}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="signup-first"
                          className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                        >
                          First Name
                        </label>
                        <input
                          id="signup-first"
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="First name"
                          className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="signup-last"
                          className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                        >
                          Last Name
                        </label>
                        <input
                          id="signup-last"
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Last name"
                          className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-email"
                        className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="signup-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signup-phone"
                        className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                      >
                        Phone Number (Optional)
                      </label>
                      <input
                        id="signup-phone"
                        type="tel"
                        value={signupPhone}
                        onChange={(e) => setSignupPhone(e.target.value)}
                        placeholder="(555) 010-2030"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signup-password"
                        className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="signup-password"
                          type={showSignupPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignupPassword((prev) => !prev)}
                          aria-label={
                            showSignupPassword ? 'Hide password' : 'Show password'
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#1A1A1A]"
                        >
                          {showSignupPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-confirm"
                        className="block text-xs font-medium text-[#1A1A1A] mb-1.5"
                      >
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          id="signup-confirm"
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#E6E6E6] rounded-md focus:border-[#00B207] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={
                            showConfirmPassword
                              ? 'Hide confirm password'
                              : 'Show confirm password'
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#1A1A1A]"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[#666666] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="accent-[#00B207] w-4 h-4 mt-0.5 rounded shrink-0"
                    />
                    <span>
                      Accept all{' '}
                      <span className="text-[#1A1A1A] font-medium">
                        Terms &amp; Conditions
                      </span>{' '}
                      and organic freshness delivery guidelines
                    </span>
                  </label>

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.98 }}
                    disabled={submitting}
                    className="w-full py-3 rounded-full bg-[#00B207] hover:bg-[#008A05] disabled:opacity-60 text-white text-sm font-semibold transition-colors min-h-[44px]"
                  >
                    {submitting ? 'Creating Account...' : 'Create Account'}
                  </motion.button>

                  <p className="text-center text-sm text-[#666666] pt-1">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="font-semibold text-[#1A1A1A] hover:text-[#00B207] transition-colors"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              )}

              {mode === 'forgot' && (
                <div className="space-y-5">
                  <div className="text-center">
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
                      Password Help
                    </h1>
                    <p className="text-sm text-[#666666] mt-1">
                      Need help regaining access to your Stayhe account?
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-[#F7F8F7] border border-[#E6E6E6] flex items-start gap-3">
                    <Info className="w-5 h-5 text-[#00B207] shrink-0 mt-0.5" />
                    <div className="text-xs text-[#666666] leading-relaxed space-y-1.5">
                      <p>
                        If you remember your current password, sign in and update it anytime from{' '}
                        <strong className="text-[#1A1A1A]">Account Settings</strong>.
                      </p>
                      <p>
                        For locked accounts, please reach out to{' '}
                        <strong className="text-[#1A1A1A]">support@stayhe.com</strong> or create a new customer account.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-3 rounded-full bg-[#00B207] hover:bg-[#008A05] text-white text-sm font-semibold transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Sign In</span>
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </main>
  );
};
