import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";

const authProxy = auth
  ? auth.middleware({
      loginUrl: "/auth/sign-in",
      publicRoutes: ["/"],
    })
  : () => NextResponse.next();

export default authProxy;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
