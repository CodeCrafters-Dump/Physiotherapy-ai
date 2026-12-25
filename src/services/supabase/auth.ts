import { supabase } from './client';

export async function signInWithGoogle() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/dashboard`,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email: string, password: string, captchaToken?: string) {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
    ...(captchaToken ? { options: { captchaToken } } : {}),
  });
  if (error) throw error;
  return data;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string,
  defaultTargetReps: number,
  captchaToken?: string,
) {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      ...(captchaToken ? { captchaToken } : {}),
      data: {
        full_name: displayName,
        default_target_reps: defaultTargetReps,
      },
    },
  });
  if (error) throw error;
  return data;
}

export async function sendEmailOtp(
  email: string,
  options?: {
    displayName?: string;
    defaultTargetReps?: number;
    shouldCreateUser?: boolean;
    captchaToken?: string;
  },
) {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }
  const normalizedEmail = email.trim().toLowerCase();
  const { data, error } = await supabase.auth.signInWithOtp({
    email: normalizedEmail,
    options: {
      emailRedirectTo: `${window.location.origin}/dashboard`,
      shouldCreateUser: options?.shouldCreateUser ?? true,
      ...(options?.captchaToken ? { captchaToken: options.captchaToken } : {}),
      ...(options?.displayName
        ? {
            data: {
              full_name: options.displayName.trim(),
              default_target_reps: options.defaultTargetReps ?? 12,
            },
          }
        : {}),
    },
  });
  if (error) throw error;
  return data;
}

export async function verifyEmailOtp(
  email: string,
  token: string,
  type: 'email' | 'signup' = 'email',
) {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }
  const normalizedEmail = email.trim().toLowerCase();
  const cleanedToken = token.replace(/\D/g, '').trim();
  if (cleanedToken.length !== 6) {
    throw new Error('Please enter the 6-digit verification code.');
  }
  const { data, error } = await supabase.auth.verifyOtp({
    email: normalizedEmail,
    token: cleanedToken,
    type,
  });
  if (error) throw error;
  return data;
}

export async function signOutUser() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
