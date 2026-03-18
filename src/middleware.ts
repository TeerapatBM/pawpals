export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: [
    "/chat/:path*",
    "/shop/:path*",
    "/customize/:path*",
    "/inventory/:path*",
    "/profile/:path*",
  ],
};
