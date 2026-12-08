import { Check, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import useAuth from '../../hooks/useAuth.js';
import {
  getPasswordChecks,
  NAME_MAX_LENGTH,
  normalizeName,
  PASSWORD_MAX_LENGTH,
  validateName,
} from '../../utils/accountValidation.js';

const EMPTY_FORM = { name: '', email: '', password: '' };

function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, login, register, authError } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({ name: false, password: false });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const nameError = isRegister ? validateName(form.name) : '';

  const passwordChecks = useMemo(
    () => (isRegister ? getPasswordChecks(form.password, { name: form.name, email: form.email }) : []),
    [isRegister, form.password, form.name, form.email],
  );

  const passwordIsValid = passwordChecks.every((check) => check.passed);

  useEffect(() => {
    if (!isAuthModalOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeAuthModal();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const updateField = (event) => {
    setFormError('');
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  };

  const markTouched = (event) => {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  };

  const submitForm = async (event) => {
    event.preventDefault();

    if (isRegister) {
      setTouched({ name: true, password: true });

      if (nameError) {
        setFormError(nameError);
        return;
      }

      if (!passwordIsValid) {
        setFormError('Please choose a stronger password that meets every rule below.');
        return;
      }
    }

    setIsSubmitting(true);

    if (mode === 'login') {
      await login({ email: form.email, password: form.password });
    } else {
      await register({ name: normalizeName(form.name), email: form.email, password: form.password });
    }

    setIsSubmitting(false);
  };

  const switchMode = () => {
    setMode((currentMode) => (currentMode === 'login' ? 'register' : 'login'));
    setForm(EMPTY_FORM);
    setTouched({ name: false, password: false });
    setFormError('');
  };

  const shownError = formError || authError;
  const showNameError = isRegister && touched.name && nameError;

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 px-4 py-6"
      role="dialog"
    >
      <div className="relative w-full max-w-md rounded-luxury bg-allavanchy-ivory p-8 shadow-luxury-soft">
        <button
          aria-label="Close"
          className="absolute right-2 top-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-allavanchy-ash transition duration-300 hover:bg-allavanchy-mist hover:text-allavanchy-ink"
          onClick={closeAuthModal}
          type="button"
        >
          <X aria-hidden="true" size={18} strokeWidth={1.5} />
        </button>

        <p className="av-eyebrow">ALLAVANCHY</p>
        <h2 className="av-heading-lg mt-2">
          {mode === 'login' ? 'Sign in to continue' : 'Create your account'}
        </h2>
        <p className="av-body mt-2 text-sm">
          {mode === 'login'
            ? 'Sign in to add items to your cart or wishlist.'
            : 'Create an account to start shopping.'}
        </p>

        <form className="mt-6 space-y-4" noValidate={isRegister} onSubmit={submitForm}>
          {shownError && (
            <p className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {shownError}
            </p>
          )}

          {isRegister && (
            <label className="block">
              <span className="av-caption">Full name</span>
              <input
                aria-describedby={showNameError ? 'auth-name-error' : undefined}
                aria-invalid={Boolean(showNameError)}
                autoComplete="name"
                className="av-input mt-2"
                maxLength={NAME_MAX_LENGTH}
                name="name"
                onBlur={markTouched}
                onChange={updateField}
                required
                type="text"
                value={form.name}
              />
              {showNameError && (
                <span className="mt-1 block text-xs text-red-700" id="auth-name-error">
                  {nameError}
                </span>
              )}
            </label>
          )}

          <label className="block">
            <span className="av-caption">Email</span>
            <input
              autoComplete="email"
              className="av-input mt-2"
              name="email"
              onChange={updateField}
              required
              type="email"
              value={form.email}
            />
          </label>

          <label className="block">
            <span className="av-caption">Password</span>
            <input
              aria-describedby={isRegister ? 'auth-password-rules' : undefined}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="av-input mt-2"
              maxLength={isRegister ? PASSWORD_MAX_LENGTH : undefined}
              name="password"
              onBlur={markTouched}
              onChange={updateField}
              required
              type="password"
              value={form.password}
            />
          </label>

          {isRegister && (form.password || touched.password) && (
            <ul className="grid gap-1 text-xs" id="auth-password-rules">
              {passwordChecks.map((check) => (
                <li
                  className={`flex items-center gap-2 ${
                    check.passed ? 'text-green-700' : 'text-allavanchy-graphite'
                  }`}
                  key={check.id}
                >
                  {check.passed ? (
                    <Check aria-hidden="true" size={13} strokeWidth={2} />
                  ) : (
                    <X aria-hidden="true" size={13} strokeWidth={2} />
                  )}
                  <span>
                    {check.label}
                    <span className="sr-only">{check.passed ? ' (met)' : ' (not met)'}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          <button className="av-button-primary w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <button className="av-link mt-6 block text-center text-sm" onClick={switchMode} type="button">
          {mode === 'login' ? "Don't have an account? Register" : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}

export default AuthModal;
