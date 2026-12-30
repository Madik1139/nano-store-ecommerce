import type { NextAuthConfig } from "next-auth";
import { isAdminRole } from "@/lib/domain/auth";

export const authConfig = {
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        if (typeof user.id === "string") {
          token.id = user.id;
        }
        token.role = isAdminRole(user.role) ? "ADMIN" : "CUSTOMER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
        session.user.role = isAdminRole(token.role) ? "ADMIN" : "CUSTOMER";
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
