import { NextResponse, type NextRequest } from "next/server";
import { sessionCookieName } from "@/modules/auth/constants";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/login" || path === "/health" || path.startsWith("/_next/")) return NextResponse.next();
  if (!request.cookies.get(sessionCookieName)?.value) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher:["/((?!favicon.ico).*)"] };
