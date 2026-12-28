import { createRemoteJWKSet, jwtVerify } from 'jose';
import { FIREBASE_CONFIG } from './firebase-config.ts';

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  name: string;
  avatar: string;
}

const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);
const EXPECTED_ISSUER = `https://securetoken.google.com/${FIREBASE_CONFIG.projectId}`;
const EXPECTED_AUDIENCE = FIREBASE_CONFIG.projectId;

/**
 * Cryptographically verify a Firebase Auth ID token using Google's public JWKS keys.
 * Works on any Firebase project without requiring IAM service-account credentials.
 */
export async function verifyFirebaseBearerToken(
  authHeader: string | undefined
): Promise<VerifiedFirebaseUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length < 40) return null;

  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: EXPECTED_ISSUER,
      audience: EXPECTED_AUDIENCE,
    });
    const uid = typeof payload.sub === 'string' ? payload.sub.trim() : '';
    if (!uid) return null;
    return {
      uid,
      email: typeof payload.email === 'string' ? payload.email : '',
      name: typeof payload.name === 'string' ? payload.name : '',
      avatar: typeof payload.picture === 'string' ? payload.picture : '',
    };
  } catch {
    return null;
  }
}
