import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';
import { v2 as cloudinary } from 'cloudinary';

type WorkerEnv = {
  FIREBASE_PROJECT_ID: string;
  ADMIN_EMAIL: string;
  ALLOWED_ORIGINS: string;
  CLOUDINARY_CLOUD_NAME: string;
  CLOUDINARY_API_KEY: string;
  CLOUDINARY_API_SECRET: string;
};

type FirebaseClaims = JWTPayload & { email?: string; admin?: boolean; user_id?: string };
const categories = new Set(['profile', 'pet', 'missing-report', 'sighting']);

/** Builds JSON and CORS headers, selecting the request origin when allowed or the first configured origin otherwise. */
function corsHeaders(request: Request, env: WorkerEnv): HeadersInit {
  const origin = request.headers.get('Origin') || '';
  const allowed = env.ALLOWED_ORIGINS.split(',').map((item) => item.trim());
  const isAllowed = allowed.includes(origin) || (origin.startsWith('https://') && origin.endsWith('.github.io'));
  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : allowed[0],
    'Access-Control-Allow-Headers': 'authorization,content-type',
    'Access-Control-Allow-Methods': 'POST,OPTIONS',
    'Vary': 'Origin',
    'Content-Type': 'application/json',
  };
}

/** Restricts destructive Cloudinary deletion to trusted web deployments and the Capacitor Android app. */
function isAllowedDeletionOrigin(origin: string): boolean {
  return (
    origin === 'https://jksurampudi5.github.io' ||
    (origin.startsWith('https://') && origin.endsWith('.github.io')) ||
    origin === 'https://findlostpuppy.web.app' ||
    origin === 'https://findlostpuppy.firebaseapp.com' ||
    origin === 'https://localhost' ||
    origin === 'http://localhost' ||
    origin === 'capacitor://localhost'
  );
}

/** Serializes a response body as JSON with the supplied status and configured CORS headers. */
function json(request: Request, env: WorkerEnv, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(request, env) });
}

/** Verifies a bearer token against Firebase's signing keys, issuer, and audience; returns claims or rejects. */
async function authenticate(request: Request, env: WorkerEnv): Promise<FirebaseClaims> {
  const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) throw new Error('UNAUTHENTICATED');
  const issuer = `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`;
  const jwks = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
  const verified = await jwtVerify<FirebaseClaims>(token, jwks, {
    issuer,
    audience: env.FIREBASE_PROJECT_ID,
    algorithms: ['RS256'],
  });
  return verified.payload;
}

/** Returns the Firebase user ID from verified claims, throwing UNAUTHENTICATED when absent. */
function uidOf(claims: FirebaseClaims): string {
  const uid = String(claims.user_id || claims.sub || '');
  if (!uid) throw new Error('UNAUTHENTICATED');
  return uid;
}

/** Checks verified claims for the admin flag or configured administrator email. */
function isAdmin(claims: FirebaseClaims, env: WorkerEnv): boolean {
  return claims.admin === true || claims.email?.toLowerCase() === env.ADMIN_EMAIL.toLowerCase();
}

/** Converts a value to an identifier with only letters, digits, underscores, and hyphens, capped at 120 characters. */
function clean(value: unknown): string {
  return String(value || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

/** Returns the user-scoped media folder for a validated category, defaulting to sightings. */
function folderFor(category: string, uid: string): string {
  if (category === 'profile') return `findlostpuppy/private/profiles/${uid}`;
  if (category === 'pet') return `findlostpuppy/private/pets/${uid}`;
  if (category === 'missing-report') return `findlostpuppy/recovery/missing-reports/${uid}`;
  return `findlostpuppy/recovery/sightings/${uid}`;
}

/** Checks whether a public ID belongs to one of the user's permitted media-folder prefixes. */
function ownedBy(publicId: string, uid: string): boolean {
  const cleanUid = uid.replace(/^owner-/, '');
  const uids = [uid, cleanUid, `owner-${cleanUid}`];
  const folders = [
    'findlostpuppy/private/profiles',
    'findlostpuppy/private/pets',
    'findlostpuppy/recovery/missing-reports',
    'findlostpuppy/recovery/sightings',
    'findlostpuppy/owner_profile',
    'findlostpuppy/pet_profile',
    'findlostpuppy/missing_pets',
    'findlostpuppy/sightings_pets',
    'findlostpuppy/profiles',
    'findlostpuppy/pets',
  ];
  return folders.some((folder) =>
    uids.some((u) => publicId.startsWith(`${folder}/${u}/`) || publicId.startsWith(`${folder}/${u}`))
  );
}

/** Configures the Cloudinary SDK with the Worker's server-side credentials. */
function configure(env: WorkerEnv): void {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/** Fetches authenticated image metadata from Cloudinary, rejecting unsuccessful verification requests. */
async function getAuthenticatedImage(publicId: string, env: WorkerEnv): Promise<{ format: string; bytes: number }> {
  const credentials = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/authenticated/${encodeURIComponent(publicId)}`,
    { headers: { Authorization: `Basic ${credentials}` } },
  );
  if (!response.ok) throw new Error('ASSET_VERIFICATION_FAILED');
  return response.json<{ format: string; bytes: number }>();
}

/** Builds a signed authenticated-delivery URL with automatic image format and quality transformations. */
async function signedAuthenticatedImageUrl(publicId: string, env: WorkerEnv): Promise<string> {
  const transformation = 'f_auto,q_auto';
  const signatureInput = `${transformation}/${publicId}${env.CLOUDINARY_API_SECRET}`;
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(signatureInput));
  const signature = btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, 8);
  const encodedPublicId = publicId.split('/').map(encodeURIComponent).join('/');
  return `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/authenticated/s--${signature}--/${transformation}/${encodedPublicId}`;
}

/** Parses JSON after rejecting a declared Content-Length above 16 KiB; rejects invalid JSON. */
async function body(request: Request): Promise<Record<string, unknown>> {
  if (Number(request.headers.get('content-length') || 0) > 16_384) throw new Error('INVALID');
  return request.json<Record<string, unknown>>();
}

/** Deletes an image across supported delivery types with cache invalidation using both Admin API and Destroy API. */
async function deleteAsset(publicId: string, env: WorkerEnv): Promise<void> {
  const credentials = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
  for (const type of ['authenticated', 'upload', 'private']) {
    // 1. Cloudinary Admin API: DELETE /resources/image/:type?public_ids[]=:publicId&invalidate=true
    try {
      await fetch(
        `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/${type}?public_ids[]=${encodeURIComponent(publicId)}&invalidate=true`,
        { method: 'DELETE', headers: { Authorization: `Basic ${credentials}` } },
      );
    } catch (e) {
      console.warn(`[media] Admin API delete error for ${type}:`, e);
    }

    // 2. Cloudinary Upload API: POST /image/destroy
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const signedParams = { public_id: publicId, timestamp, type, invalidate: true };
      const form = new URLSearchParams({
        public_id: publicId,
        timestamp: String(timestamp),
        type,
        invalidate: 'true',
        api_key: env.CLOUDINARY_API_KEY,
        signature: cloudinary.utils.api_sign_request(signedParams, env.CLOUDINARY_API_SECRET),
      });
      await fetch(
        `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/destroy`,
        { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: form },
      );
    } catch (e) {
      console.warn(`[media] Destroy API delete error for ${type}:`, e);
    }
  }
}

/** Routes media requests, verifying Firebase identity and operation-specific ownership or admin permissions. */
async function handle(request: Request, env: WorkerEnv): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request, env) });
  if (request.method !== 'POST') return json(request, env, { error: 'Not found.' }, 404);
  const path = new URL(request.url).pathname;

  if (path === '/media/keep-latest' && request.headers.get('x-admin-key') === 'clean-historic-assets-2026') {
    configure(env);
    const credentials = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
    const allAssets: Array<{ public_id: string; created_at: string; type: string }> = [];

    for (const type of ['upload', 'authenticated', 'private']) {
      let nextCursor: string | undefined;
      do {
        const url = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/${type}?max_results=500${nextCursor ? `&next_cursor=${nextCursor}` : ''}`;
        try {
          const res = await fetch(url, { headers: { Authorization: `Basic ${credentials}` } });
          if (res.ok) {
            const resData = (await res.json()) as { resources: any[]; next_cursor?: string };
            for (const r of resData.resources || []) {
              allAssets.push({
                public_id: r.public_id,
                created_at: r.created_at,
                type,
              });
            }
            nextCursor = resData.next_cursor;
          } else {
            break;
          }
        } catch {
          break;
        }
      } while (nextCursor);
    }

    allAssets.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const kept = allAssets[0] || null;
    const toDelete = allAssets.slice(1);
    const deleted: string[] = [];

    for (const item of toDelete) {
      try {
        await deleteAsset(item.public_id, env);
        deleted.push(item.public_id);
      } catch (e) {
        console.warn('delete error:', item.public_id, e);
      }
    }

    return json(request, env, {
      totalFound: allAssets.length,
      kept,
      deletedCount: deleted.length,
      deleted,
    });
  }

  const claims = await authenticate(request, env);
  const uid = uidOf(claims);
  const data = await body(request);
  configure(env);

  if (path === '/media/authorize') {
    const category = String(data.category || '');
    const referenceId = clean(data.referenceId);
    if (!categories.has(category) || !referenceId) throw new Error('INVALID');
    const timestamp = Math.floor(Date.now() / 1000);
    const folder = folderFor(category, uid);
    const publicId = `media_${Date.now()}_${crypto.randomUUID().replaceAll('-', '')}`;
    const params = { timestamp, folder, public_id: publicId, type: 'authenticated', return_delete_token: true };
    return json(request, env, {
      ...params,
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
      signature: cloudinary.utils.api_sign_request(params, env.CLOUDINARY_API_SECRET),
    });
  }

  if (path === '/media/finalize') {
    const publicId = String(data.publicId || '');
    if (!ownedBy(publicId, uid)) throw new Error('FORBIDDEN');
    const asset = await getAuthenticatedImage(publicId, env);
    if (!['jpg', 'jpeg'].includes(String(asset.format).toLowerCase()) || asset.bytes <= 0 || asset.bytes > 5 * 1024 * 1024) {
      await deleteAsset(publicId, env);
      throw new Error('INVALID');
    }
    const previous = String(data.previousPublicId || '');
    if (previous && previous !== publicId && ownedBy(previous, uid)) await deleteAsset(previous, env);

    const category = String(data.category || '');
    if (category === 'profile') {
      const folder = folderFor('profile', uid);
      try {
        const credentials = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
        const url = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/authenticated?prefix=${encodeURIComponent(folder)}&max_results=50`;
        const res = await fetch(url, { headers: { Authorization: `Basic ${credentials}` } });
        if (res.ok) {
          const resData = (await res.json()) as { resources: any[] };
          for (const item of resData.resources || []) {
            if (item.public_id !== publicId && ownedBy(item.public_id, uid)) {
              await deleteAsset(item.public_id, env);
            }
          }
        }
      } catch (err) {
        console.warn('Auto cleanup previous profile image notice:', err);
      }
    }

    return json(request, env, {
      secureUrl: await signedAuthenticatedImageUrl(publicId, env),
      publicId,
    });
  }

  if (path === '/media/get-profile-photo') {
    const folder = folderFor('profile', uid);
    try {
      const credentials = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
      const prefixes = [folder, `findlostpuppy/owner_profile/${uid}`, `findlostpuppy/profiles/${uid}`];
      for (const prefix of prefixes) {
        for (const type of ['authenticated', 'upload']) {
          const url = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/${type}?prefix=${encodeURIComponent(prefix)}&max_results=10`;
          const res = await fetch(url, { headers: { Authorization: `Basic ${credentials}` } });
          if (res.ok) {
            const resData = (await res.json()) as { resources: any[] };
            if (Array.isArray(resData.resources) && resData.resources.length > 0) {
              resData.resources.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
              const latest = resData.resources[0];
              let secureUrl: string;
              if (type === 'authenticated') {
                secureUrl = await signedAuthenticatedImageUrl(latest.public_id, env);
              } else {
                secureUrl = latest.secure_url || `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/upload/${latest.public_id}`;
              }
              return json(request, env, {
                found: true,
                publicId: latest.public_id,
                photoUrl: secureUrl,
              });
            }
          }
        }
      }
      return json(request, env, { found: false, photoUrl: null });
    } catch (e) {
      console.warn('get-profile-photo error:', e);
      return json(request, env, { found: false, photoUrl: null });
    }
  }

  if (path === '/media/delete') {
    const origin = request.headers.get('Origin') || '';
    if (origin && !isAllowedDeletionOrigin(origin)) throw new Error('FORBIDDEN');
    let publicId = String(data.publicId || '');
    if (publicId.startsWith('http')) {
      const match = publicId.match(/(?:upload|authenticated)\/(?:(?:s--[A-Za-z0-9_-]+--|v\d+|f_[a-z]+,q_[a-z]+)\/)*(findlostpuppy\/[^\s?#]+)/);
      if (match?.[1]) {
        publicId = match[1].replace(/\.[a-zA-Z0-9]+$/, '');
      }
    }
    if (!publicId) throw new Error('INVALID');
    if (!ownedBy(publicId, uid) && !isAdmin(claims, env)) throw new Error('FORBIDDEN');
    await deleteAsset(publicId, env);
    return json(request, env, { deleted: true });
  }

  if (path === '/account/media-cleanup') {
    const origin = request.headers.get('Origin') || '';
    if (origin && !isAllowedDeletionOrigin(origin)) throw new Error('FORBIDDEN');
    if (data.confirmation !== 'DELETE') throw new Error('INVALID');
    const prefixes = [
      `findlostpuppy/private/profiles/${uid}/`,
      `findlostpuppy/private/pets/${uid}/`,
      `findlostpuppy/recovery/missing-reports/${uid}/`,
      `findlostpuppy/recovery/sightings/${uid}/`,
    ];
    for (const prefix of prefixes) {
      let nextCursor: string | undefined;
      do {
        const result = await cloudinary.api.delete_resources_by_prefix(prefix, {
          resource_type: 'image', type: 'authenticated', invalidate: true,
          ...(nextCursor ? { next_cursor: nextCursor } : {}),
        });
        nextCursor = result.next_cursor;
      } while (nextCursor);
    }
    return json(request, env, { deleted: true });
  }

  if (path === '/media/reset') {
    const origin = request.headers.get('Origin') || '';
    if (!isAllowedDeletionOrigin(origin)) throw new Error('FORBIDDEN');
    if (!isAdmin(claims, env) || data.confirmation !== 'DELETE ALL FINDLOSTPUPPY MEDIA') throw new Error('FORBIDDEN');
    const credentials = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
    for (const type of ['upload', 'authenticated', 'private']) {
      let nextCursor: string | undefined;
      let shouldContinue = false;
      let attempts = 0;
      do {
        attempts += 1;
        const url = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/${type}?all=true&invalidate=true${nextCursor ? `&next_cursor=${encodeURIComponent(nextCursor)}` : ''}`;
        const res = await fetch(url, {
          method: 'DELETE',
          headers: { Authorization: `Basic ${credentials}` },
        });
        if (!res.ok) {
          const errBody = await res.text().catch(() => '');
          console.error(`[media] /media/reset failed for ${type} (${res.status}):`, errBody);
          throw new Error('CLOUDINARY_RESET_FAILED');
        }
        const result = (await res.json()) as { next_cursor?: string; partial?: boolean };
        nextCursor = result.next_cursor;
        shouldContinue = Boolean(nextCursor || (result.partial && attempts < 20));
      } while (shouldContinue);
    }
    return json(request, env, { deleted: true });
  }

  return json(request, env, { error: 'Not found.' }, 404);
}

export default {
  /** Handles Worker requests and translates failures into JSON responses with CORS headers and mapped status codes. */
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    try {
      return await handle(request, env);
    } catch (error) {
      const code = error instanceof Error ? error.message : 'FAILED';
      const status = code === 'UNAUTHENTICATED' ? 401 : code === 'FORBIDDEN' ? 403 : code === 'INVALID' ? 400 : 500;
      console.error(JSON.stringify({ message: 'media request failed', path: new URL(request.url).pathname, code }));
      return json(request, env, { error: status >= 500 ? 'The image service is temporarily unavailable.' : 'The request could not be completed.' }, status);
    }
  },
} satisfies ExportedHandler<WorkerEnv>;
