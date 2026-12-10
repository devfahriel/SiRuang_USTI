'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
} from 'lucide-react';
import { useSiRuang } from '@/context/SiRuangContext';

export function LoginScreen() {
  const { loginWithEmail } = useSiRuang();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');
    setPasswordError('');
    setFormError('');

    let hasErr = false;
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setEmailError('Email kampus wajib diisi.');
      hasErr = true;
    } else if (!trimmedEmail.endsWith('@usti.ac.id')) {
      setEmailError('Email harus menggunakan domain resmi @usti.ac.id.');
      hasErr = true;
    }

    if (!password.trim()) {
      setPasswordError('Kata sandi wajib diisi.');
      hasErr = true;
    } else if (password.trim().length < 6) {
      setPasswordError('Kata sandi minimal 6 karakter.');
      hasErr = true;
    }

    if (hasErr) return;

    const result = loginWithEmail(trimmedEmail, password);
    if (!result.ok && result.error) {
      setFormError(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        {/* Academic Brand Header */}
        <div className="text-center mb-6">
          <div className="mx-auto inline-flex h-24 w-24 items-center justify-center rounded-2xl bg-white border border-[#E2E8F0] p-2 shadow-sm">
            <img
              src="/images/logo-usti.png"
              alt="Logo Universitas Sains dan Teknologi Indonesia"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="mt-4 font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            SiRuang USTI
          </h1>
          <p className="mt-1 text-sm font-medium text-[#475569]">
            Sistem Informasi &amp; Booking Ruang Kelas
          </p>
          <p className="text-xs text-[#475569]">
            Universitas Sains dan Teknologi Indonesia
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 sm:p-7">
          <h2 className="font-heading text-lg font-bold text-[#0F172A] mb-1">
            Masuk Akun Kampus
          </h2>
          <p className="text-sm text-[#475569] mb-5">
            Gunakan email SSO kampus (<span className="font-medium text-[#0F3D6E]">@usti.ac.id</span>) untuk memantau dan memesan ruang belajar.
          </p>

          {formError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3 text-sm text-[#991B1B]"
            >
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-[#B91C1C]" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-[#0F172A] mb-1.5"
              >
                Email Kampus (@usti.ac.id)
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                }}
                placeholder="nama.anda@usti.ac.id"
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? 'login-email-error' : undefined}
                className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-base text-[#0F172A] bg-white placeholder:text-slate-400 transition-colors ${
                  emailError
                    ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                    : 'border-slate-300 focus:border-[#0F3D6E]'
                }`}
              />
              {emailError && (
                <p
                  id="login-email-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{emailError}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-[#0F172A] mb-1.5"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder="Minimal 6 karakter"
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'login-password-error' : undefined}
                  className={`w-full min-h-[44px] rounded-xl border pl-3.5 pr-12 py-2.5 text-base text-[#0F172A] bg-white placeholder:text-slate-400 transition-colors ${
                    passwordError
                      ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                      : 'border-slate-300 focus:border-[#0F3D6E]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-0 top-0 h-[44px] w-[44px] flex items-center justify-center text-[#475569] hover:text-[#0F172A]"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordError && (
                <p
                  id="login-password-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B91C1C]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{passwordError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D6E] px-4 py-3 text-base font-semibold text-white hover:bg-[#0A2C52] transition-colors shadow-sm"
            >
              <LogIn className="h-5 w-5" aria-hidden="true" />
              <span>Masuk ke SiRuang USTI</span>
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-[#475569] flex items-center justify-center gap-1.5">
          <KeyRound className="h-3.5 w-3.5 text-[#0F3D6E]" aria-hidden="true" />
          <span>Mode prototipe lokal (localStorage) — siap migrasi ke Supabase</span>
        </p>
      </div>
    </div>
  );
}
