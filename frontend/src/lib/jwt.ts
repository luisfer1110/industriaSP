export type JwtPayload = {
  sub: number;
  email: string;
  rol?: string;
  iat?: number;
  exp?: number;
};

function base64UrlToBase64(input: string): string {
  let output = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = output.length % 4;
  if (pad) output += "=".repeat(4 - pad);
  return output;
}

export function decodeJwt(token: string | null): JwtPayload | null {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(base64UrlToBase64(parts[1])));
    return payload as JwtPayload;
  } catch (e) {
    console.warn("No se pudo decodificar el JWT", e);
    return null;
  }
}

export function getUserIdFromToken(token: string | null): number | null {
  const payload = decodeJwt(token);
  return payload?.sub ?? null;
}