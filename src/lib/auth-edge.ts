import { jwtVerify } from "jose";
import type { SessionPayload } from "./auth";

const secret = new TextEncoder().encode(process.env.JWT_SECRET as string);

export async function verifySessionTokenEdge(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}
