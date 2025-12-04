import NextAuth from "next-auth";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [{
    id: "newsniper",
    name: "NEWSNIPER",
    type: "oidc",
    issuer: "https://auth.newsniper.org",
    wellKnown: "https://auth.newsniper.org/.well-known/openid-configuration",
    clientId: process.env.AUTH_NEWSNIPER_ID,
    clientSecret: process.env.AUTH_NEWSNIPER_SECRET,
  }],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith('/dashboard');
      const isOnLogin = nextUrl.pathname.startsWith('/login');

      if (isOnDashboard) {
        if (isLoggedIn) return true;
        return false; // 로그인 페이지로 리다이렉트
      }

      if (isOnLogin) {
        if (isLoggedIn) {
          return Response.redirect(new URL('/dashboard', nextUrl));
        }
        return true;
      }

      return true;
    },
  },
  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET || "dummy-secret-do-not-use-in-prod",
});