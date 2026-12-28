import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import {
  deleteUser,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  onIdTokenChanged,
  reauthenticateWithPopup,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { FIREBASE_CONFIG } from './lib/firebase-config';

declare global {
  interface Window {
    _qeitc?: Record<string, unknown>;
    _wygldfc?: Record<string, unknown>;
    __obFirebaseReady?: boolean;
    __obFirebaseAuthError?: string;
  }
}

interface MemberResponse {
  logged_in: boolean;
  off: boolean;
  member: {
    id: string;
    sub: string;
    email: string;
    name: string;
    avatar: string;
    guest: false;
  } | null;
}

// API routes backed by Cloudflare Workers + D1 (or local server.ts fallback)
const API_PREFIXES = ['/t454/', '/c3ir/', '/chi3', '/b1xc', '/api/daily/ouchblocks/'];

// Auth-only Firebase setup: Google Sign-In uses Firebase Auth (50k MAU free),
// while saves/scores/boards/comments go to Cloudflare D1 via REST API (0 Firestore reads/writes).
const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Optional Firebase Analytics (guarded for environments without cookie/analytics support)
isAnalyticsSupported()
  .then((supported) => {
    if (supported) getAnalytics(app);
  })
  .catch(() => {});

// Hide Gmail / Email OTP login UI immediately inside the original OuchBlocks sign-in dialog
function injectGoogleOnlyStyles() {
  if (document.getElementById('ob-google-only-style')) return;
  const style = document.createElement('style');
  style.id = 'ob-google-only-style';
  style.textContent = `
    #obAuthDlg .oa-or,
    #obAuthDlg .oa-email-open,
    #obAuthDlg .oa-pane-email,
    #obAuthDlg .oa-pane-code {
      display: none !important;
    }
    #obAuthDlg .oa-pane-welcome {
      gap: 0 !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}
injectGoogleOnlyStyles();

// Short-lived Firebase ID token kept strictly in JS memory (never stored in localStorage)
let currentUser: User | null = null;
let currentIdToken = '';
let authResolved = false;
let resolveInitialAuth: ((user: User | null) => void) | null = null;
const initialAuthPromise = new Promise<User | null>((resolve) => {
  resolveInitialAuth = resolve;
});

function buildMemberPayload(user: User | null): MemberResponse {
  if (!user) {
    return { logged_in: false, off: false, member: null };
  }
  return {
    logged_in: true,
    off: false,
    member: {
      id: user.uid,
      sub: user.uid,
      email: user.email || '',
      name: user.displayName || user.email?.split('@')[0] || 'Player',
      avatar: user.photoURL || '',
      guest: false,
    },
  };
}

function paintMemberDom(payload: MemberResponse) {
  document.querySelectorAll('[data-nq-if-member]').forEach((el) => {
    (el as HTMLElement).hidden = !payload.logged_in;
  });
  document.querySelectorAll('[data-nq-if-guest]').forEach((el) => {
    (el as HTMLElement).hidden = Boolean(payload.logged_in);
  });
  const m = payload.member;
  document.querySelectorAll('[data-nq-member-name]').forEach((el) => {
    el.textContent = m?.name || '';
  });
  document.querySelectorAll('[data-nq-member-email]').forEach((el) => {
    el.textContent = m?.email || '';
  });
  document.querySelectorAll('img[data-nq-member-avatar]').forEach((el) => {
    const img = el as HTMLImageElement;
    if (m?.avatar) img.src = m.avatar;
    img.hidden = !m?.avatar;
  });
}

function notifyAuthState(user: User | null) {
  const payload = buildMemberPayload(user);
  paintMemberDom(payload);
  try {
    document.dispatchEvent(new CustomEvent('nq:me', { detail: payload }));
  } catch {
    // Ignore event errors in restricted contexts
  }
}

async function refreshIdToken(user: User | null, forceRefresh = false): Promise<string> {
  if (!user) {
    currentIdToken = '';
    return '';
  }
  try {
    currentIdToken = await user.getIdToken(forceRefresh);
    return currentIdToken;
  } catch {
    if (forceRefresh) currentIdToken = '';
    return '';
  }
}

// Wrap same-origin fetch so API routes receive Authorization: Bearer <Firebase ID Token>
const nativeFetch = window.fetch.bind(window);
const authAwareFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  try {
    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const parsed = new URL(rawUrl, window.location.origin);
    const isSameApi =
      parsed.origin === window.location.origin &&
      API_PREFIXES.some((prefix) => parsed.pathname.startsWith(prefix));

    if (isSameApi) {
      if (!authResolved) {
        await Promise.race([
          initialAuthPromise,
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 3500)),
        ]);
      }
      if (currentUser) {
        let token = currentIdToken || (await refreshIdToken(currentUser));
        if (!token) {
          token = await refreshIdToken(currentUser, true);
        }
        if (!token) {
          return new Response(JSON.stringify({ error: 'token_expired' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        const buildHeaders = (bearer: string) => {
          const h = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
          h.set('Authorization', `Bearer ${bearer}`);
          return h;
        };
        const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
        if (!headers.has('Authorization')) {
          headers.set('Authorization', `Bearer ${token}`);
        }
        const res = await nativeFetch(input, { ...init, headers });
        if (res.status === 401 && currentUser && !(input instanceof Request)) {
          const refreshed = await refreshIdToken(currentUser, true);
          if (refreshed && refreshed !== token) {
            return nativeFetch(input, { ...init, headers: buildHeaders(refreshed) });
          }
        }
        return res;
      }
    }
  } catch {
    // Fall through to native fetch if URL parsing fails
  }
  return nativeFetch(input, init);
};

// Use defineProperty because some browser environments expose window.fetch as a getter-only property
function installFetchWrapper() {
  const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
  if (!desc || desc.configurable) {
    try {
      Object.defineProperty(window, 'fetch', {
        value: authAwareFetch,
        writable: true,
        configurable: true,
      });
      return;
    } catch {
      // Fall through if the host forbids redefining fetch
    }
  }
  if (desc && typeof desc.set === 'function') {
    try {
      window.fetch = authAwareFetch;
    } catch {
      // Ignore if setter rejects reassignment
    }
  }
}
installFetchWrapper();

// Keep short-lived ID token fresh without re-emitting nq:me on silent background refreshes
onIdTokenChanged(auth, async (user) => {
  currentUser = user;
  if (user) {
    await refreshIdToken(user);
  } else {
    currentIdToken = '';
  }
});

// Keep current auth state synchronized across tabs and page loads
onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  await refreshIdToken(user);
  if (!authResolved) {
    authResolved = true;
    resolveInitialAuth?.(user);
  }
  notifyAuthState(user);
});

async function firebaseMe(): Promise<MemberResponse> {
  if (!authResolved) await initialAuthPromise;
  await refreshIdToken(currentUser);
  return buildMemberPayload(currentUser);
}

async function firebaseLogin(): Promise<MemberResponse> {
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    currentUser = cred.user;
    await refreshIdToken(cred.user);
    notifyAuthState(cred.user);
    return buildMemberPayload(cred.user);
  } catch (err) {
    const code = (err as { code?: string })?.code || 'auth_failed';
    window.__obFirebaseAuthError = code;
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return buildMemberPayload(currentUser);
    }
    throw err;
  }
}

function clearGuestSdkSession() {
  try {
    const sdk = window._wygldfc as { resetSession?: () => void } | undefined;
    if (sdk && typeof sdk.resetSession === 'function') {
      sdk.resetSession();
    }
  } catch {
    // Ignore storage/window errors
  }
}

async function firebaseLogout(): Promise<{ ok: true }> {
  await signOut(auth);
  currentUser = null;
  currentIdToken = '';
  clearGuestSdkSession();
  await nativeFetch('/t454/logout', {
    method: 'POST',
    credentials: 'same-origin',
  }).catch(() => {});
  notifyAuthState(null);
  return { ok: true };
}

async function requestBackendDelete(token: string) {
  const res = await nativeFetch('/t454/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ confirm: 'DELETE' }),
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`backend_delete_${res.status}`);
  }
}

async function firebaseDeleteAccount(confirm: string): Promise<{ ok: true }> {
  if (confirm !== 'DELETE') {
    const err = new Error('Pass "DELETE" to confirm.') as Error & { code?: string };
    err.code = 'confirm_required';
    throw err;
  }
  const user = auth.currentUser;
  if (!user) return { ok: true };

  try {
    const token = await user.getIdToken();
    await requestBackendDelete(token);
    await deleteUser(user);
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/requires-recent-login') {
      await reauthenticateWithPopup(user, googleProvider);
      const refreshedToken = await user.getIdToken(true);
      await requestBackendDelete(refreshedToken);
      await deleteUser(user);
    } else {
      throw err;
    }
  }
  currentUser = null;
  currentIdToken = '';
  clearGuestSdkSession();
  notifyAuthState(null);
  return { ok: true };
}

function showAuthDialogError(code: string) {
  const msgEl = document.querySelector('#obAuthDlg .oa-msg') as HTMLElement | null;
  if (!msgEl) return;
  const isVi = /^vi/i.test(document.documentElement.lang || '');
  let text = isVi ? 'Không thể đăng nhập Google. Vui lòng thử lại.' : 'Could not sign in with Google. Please try again.';
  if (code === 'auth/unauthorized-domain') {
    text = isVi
      ? 'Tên miền này chưa được thêm vào Authorized domains trong Firebase Auth.'
      : 'This domain is not yet added to Authorized domains in Firebase Auth.';
  } else if (code === 'auth/operation-not-allowed') {
    text = isVi
      ? 'Hãy bật Google Sign-In trong Firebase Console → Authentication → Sign-in method.'
      : 'Please enable Google Sign-In in Firebase Console → Authentication → Sign-in method.';
  } else if (code === 'auth/popup-blocked') {
    text = isVi
      ? 'Trình duyệt đang chặn cửa sổ đăng nhập Google. Hãy cho phép popup và thử lại.'
      : 'Popup was blocked by the browser. Please allow popups and try again.';
  }
  msgEl.textContent = text;
  msgEl.classList.add('is-err');
}

function patchMemberSdk(target?: Record<string, unknown>) {
  const sdk = target || window._qeitc || {};
  sdk.me = firebaseMe;
  sdk.refresh = async () => {
    const info = await firebaseMe();
    notifyAuthState(currentUser);
    return info;
  };
  sdk.login = () => {
    void firebaseLogin().catch((err) => {
      const code = (err as { code?: string })?.code || 'auth_failed';
      showAuthDialogError(code);
    });
  };
  sdk.logout = firebaseLogout;
  sdk.deleteAccount = firebaseDeleteAccount;
  // Disable legacy email OTP helpers so only Google Sign-In is active
  sdk.email = undefined;
  return sdk;
}

// Install immediately AND keep patched whenever /r6lf/05a0b3d147c9.js defines _qeitc
window._qeitc = patchMemberSdk(window._qeitc);

const pollTimer = window.setInterval(() => {
  if (window._qeitc && (window._qeitc as { me?: unknown }).me !== firebaseMe) {
    window._qeitc = patchMemberSdk(window._qeitc);
  }
}, 120);
window.setTimeout(() => window.clearInterval(pollTimer), 15_000);

window.__obFirebaseReady = true;
