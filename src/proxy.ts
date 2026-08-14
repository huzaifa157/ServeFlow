import { auth } from "@/auth";

export default auth((req) => {
  const isProtected =
    req.nextUrl.pathname.startsWith("/staff") ||
    req.nextUrl.pathname.startsWith("/admin");

  if (isProtected && !req.auth) {
    const loginUrl = new URL("/login", req.nextUrl);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return Response.redirect(loginUrl);
  }
});

export const config = {
  matcher: ["/staff/:path*", "/admin/:path*"],
};
