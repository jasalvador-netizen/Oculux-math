const TOKEN_KEY = 'oculux_session_token';
const USER_ID_KEY = 'oculux_user_id';
const USER_EMAIL_KEY = 'oculux_user_email';
const IMPERSONATE_USER_ID_KEY = 'oculux_impersonate_user_id';
const PREVIEW_ROLE_KEY = 'oculux_preview_role';

export function saveOculuxSession(
  user: { id: string; email?: string },
  sessionToken?: string | null
): void {
  if (typeof window === 'undefined') return;
  try {
    if (user.id) window.localStorage.setItem(USER_ID_KEY, user.id);
    if (user.email) window.localStorage.setItem(USER_EMAIL_KEY, user.email);
    if (sessionToken) window.localStorage.setItem(TOKEN_KEY, sessionToken);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function setOculuxImpersonatedUserId(userId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (userId) {
      window.sessionStorage.setItem(IMPERSONATE_USER_ID_KEY, userId);
    } else {
      window.sessionStorage.removeItem(IMPERSONATE_USER_ID_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function setOculuxPreviewRole(role: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (role) {
      window.sessionStorage.setItem(PREVIEW_ROLE_KEY, role);
    } else {
      window.sessionStorage.removeItem(PREVIEW_ROLE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearOculuxSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_ID_KEY);
    window.localStorage.removeItem(USER_EMAIL_KEY);
    window.sessionStorage.removeItem(IMPERSONATE_USER_ID_KEY);
    window.sessionStorage.removeItem(PREVIEW_ROLE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getOculuxSessionToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getOculuxAuthHeaders(
  extraHeaders: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = { ...extraHeaders };
  if (typeof window === 'undefined') return headers;
  try {
    const token = window.localStorage.getItem(TOKEN_KEY);
    const email = window.localStorage.getItem(USER_EMAIL_KEY);
    const userId = window.localStorage.getItem(USER_ID_KEY);
    const impersonateId = window.sessionStorage.getItem(IMPERSONATE_USER_ID_KEY);
    const previewRole = window.sessionStorage.getItem(PREVIEW_ROLE_KEY);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    if (email) {
      headers['x-user-email'] = email;
    }
    if (userId) {
      headers['x-user-id'] = userId;
    }
    if (impersonateId) {
      headers['x-impersonate-user-id'] = impersonateId;
    }
    if (previewRole) {
      headers['x-preview-role'] = previewRole;
    }
  } catch {
    // Ignore storage access errors
  }
  return headers;
}
