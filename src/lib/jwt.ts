export interface JwtHeader {
  alg: string;
  typ: string;
}

export const generateSignature = async (
  header: JwtHeader,
  payload: object,
  secret: string
): Promise<string> => {
  const algorithm = header.alg;

  if (!algorithm || !algorithm.startsWith('HS')) {
    throw new Error('Unsupported algorithm. Only HMAC-based algorithms (HS256, HS384, HS512) are supported.');
  }

  const crypto = window.crypto.subtle;
  const key = await crypto.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: `SHA-${algorithm.slice(2)}` },
    false,
    ['sign']
  );

  const data = `${btoa(JSON.stringify(header)).replace(/=/g, '')}.${btoa(JSON.stringify(payload)).replace(/=/g, '')}`;
  const signatureBuffer = await crypto.sign('HMAC', key, new TextEncoder().encode(data));

  return btoa(String.fromCharCode(...new Uint8Array(signatureBuffer)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};