import NextAuth, {
  DefaultSession,
  DefaultUser,
  getServerSession,
  NextAuthOptions,
} from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { db } from "./db";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { GetServerSidePropsContext } from "next";
import { stripe } from "./stripe";

declare module "next-auth" {
  interface Session {
    id: string;
    error?: "RefreshAccessTokenError";
    accessToken: string;
    user: DefaultSession["user"] & {
      id: string;
      stripeCustomerId: string;
      isActive: boolean;
      subscriptionID: string;
      status: string;
      newUser: boolean;
      trialEnd: Date;
      studiedTime: {
        date: Date;
        time: number;
      }[];
    };
  }

  interface User {
    stripeCustomerId: string;
    isActive: boolean;
    subscriptionID: string;
    status: string;
    newUser: boolean;
    trialEnd: Date;
    studiedTime: {
      date: Date;
      time: number;
    }[];
  }
  interface Token {
    accessToken: string;
  }
  interface JWT {
    access_token: string;
    expires_at: number;
    refresh_token: string;
    error?: "RefreshAccessTokenError";
  }
}

type SessionStrategy = "jwt" | "database";

// async function refreshAccessToken(token) {
//   try {
//     const urlSearchParams = new URLSearchParams();
//     urlSearchParams.append("client_id", process.env.GOOGLE_CLIENT_ID!);
//     urlSearchParams.append("client_secret", process.env.GOOGLE_CLIENT_SECRET!);
//     urlSearchParams.append("grant_type", "refresh_token");
//     // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
//     urlSearchParams.append("refresh_token", token.refreshToken);

//     const url =
//       "https://oauth2.googleapis.com/token?" + urlSearchParams.toString();

//     const response = await fetch(url, {
//       headers: {
//         "Content-Type": "application/x-www-form-urlencoded",
//       },
//       method: "POST",
//     });

//     const refreshedTokens = await response.json();

//     if (!response.ok) {
//       throw refreshedTokens;
//     }

//     return {
//       ...token,
//       accessToken: refreshedTokens.access_token,
//       accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
//       refreshToken: refreshedTokens.refresh_token ?? token.refreshToken, // Fall back to old refresh token
//     };
//   } catch (error) {
//     console.log(error);

//     return {
//       ...token,
//       error: "RefreshAccessTokenError",
//     };
//   }
// }
async function refreshAccessToken(
  // userId,
  userAccount: {
    id: string;
    userId: string;
    type: string;
    provider: string;
    providerAccountId: string;
    refresh_token: string | null;
    access_token: string | null;
    expires_at: number | null;
    token_type: string | null;
    scope: string | null;
    id_token: string | null;
    session_state: string | null;
    refresh_token_expires_in: number | null;
  },
) {
  try {
    // const accounts = await db.account.findMany({
    //   where: { userId: userId },
    // });

    // const userAccount = accounts[0];

    if (userAccount?.refresh_token_expires_in) {
      if (
        new Date(userAccount.refresh_token_expires_in) > new Date(Date.now())
      ) {
        return;
      }
    }

    const refreshToken = userAccount?.refresh_token;

    const urlSearchParams = new URLSearchParams();
    urlSearchParams.append("client_id", process.env.GOOGLE_CLIENT_ID!);
    urlSearchParams.append("client_secret", process.env.GOOGLE_CLIENT_SECRET!);
    urlSearchParams.append("grant_type", "refresh_token");
    urlSearchParams.append("refresh_token", refreshToken!);

    const url =
      "https://oauth2.googleapis.com/token?" + urlSearchParams.toString();

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      method: "POST",
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      if (refreshedTokens.error === "invalid_grant") {
        await db.account.update({
          where: { id: userAccount?.id },
          data: {
            refresh_token: userAccount.refresh_token,
            access_token: userAccount.access_token,
            refresh_token_expires_in: new Date(
              Date.now() + userAccount.refresh_token_expires_in! * 1000,
            ).getTime(),
          },
        });
        return;
      }
      throw refreshedTokens;
    }

    await db.account.update({
      where: { id: userAccount?.id },
      data: {
        refresh_token: refreshedTokens.refresh_token ?? refreshToken,
        access_token: refreshedTokens.access_token,
        refresh_token_expires_in: new Date(
          Date.now() + refreshedTokens.expires_in * 1000,
        ).getTime(),
      },
    });
    return refreshedTokens.refresh_token;
  } catch (error) {
    console.log(error);
  }
}

// const scopes = [
//   "https://www.googleapis.com/auth/calendar",
//   "https://www.googleapis.com/auth/userinfo.email",
//   "https://www.googleapis.com/auth/userinfo.profile",
// ];
// const authorizationUrl = new URL(
//   "https://accounts.google.com/o/oauth2/v2/auth",
// );
// authorizationUrl.searchParams.set("prompt", "consent");
// authorizationUrl.searchParams.set("access_type", "offline");
// authorizationUrl.searchParams.set("response_type", "code");

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          scope:
            "https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile",
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  adapter: PrismaAdapter(db),
  secret: "ElLhvmMPzd5Z+W0mRQzFxrS6JwS0U49MMEZQ51ltciQ=",
  debug: false,
  // session: {
  //   strategy: "jwt" as SessionStrategy,
  // },
  // events: {
  //   async signIn(payload) {
  //     await refreshAccessToken(payload.user.id, payload.account);
  //   },
  // },
  events: {
    session: async (message) => {
      // console.log("Event Session", message.session);
      const user = message.session.user;
      // const account = await db.account.findFirst({
      //   where: {
      //     userId: user.id,
      //   },
      // });
      // if (
      //   account?.expires_at &&
      //   new Date(account?.expires_at) < new Date(Date.now())
      // ) {
      //   await db.session.delete({
      //     where: {
      //       id: message.session.id,
      //     },
      //   });
      //   return;
      // }
      if (
        user.status === "trial" &&
        user.trialEnd !== null &&
        user.trialEnd !== undefined &&
        user.trialEnd !== new Date() &&
        // Check if we're past the trial end date
        new Date(user.trialEnd) < new Date()
      ) {
        await db.user.update({
          where: { id: user.id },
          data: {
            status: "inactive",
            isActive: false,
          },
        });
      }
    },
    createUser: async ({ user }) => {
      await stripe.customers
        .create({
          email: user.email!,
          name: user.name!,
        })
        .then(async (customer) => {
          return db.user.update({
            where: { id: user.id },
            data: {
              stripeCustomerId: customer.id,
            },
          });
        });
    },
    // signIn: async ({ user, isNewUser }) => {
    //   if (
    //     user.status === "trial" &&
    //     user.trialEnd !== null &&
    //     user.trialEnd !== undefined &&
    //     user.trialEnd !== new Date() &&
    //     // Check if we're past the trial end date
    //     new Date(user.trialEnd) < new Date()
    //   ) {
    //     await db.user.update({
    //       where: { id: user.id },
    //       data: {
    //         status: "inactive",
    //         isActive: false,
    //       },
    //     });
    //   }
    // },
  },
  callbacks: {
    // async jwt({ token, user, account }) {
    //   // Initial sign in
    //   if (account && user) {
    //     return {
    //       accessToken: account.access_token,
    //       accessTokenExpires: Date.now() + account.expires_in * 1000,
    //       refreshToken: account.refresh_token,
    //       user,
    //     };
    //   }

    //   // Return previous token if the access token has not expired yet
    //   if (Date.now() < token.accessTokenExpires) {
    //     return token;
    //   }

    //   // Access token has expired, try to update it
    //   return refreshAccessToken(token);
    // },
    // async session({ session, token }) {
    //   session.user = token.user;
    //   session.accessToken = token.accessToken;
    //   session.error = token.error;

    //   return session;
    // },
    jwt: async ({ token, account, user, profile }) => {
      console.log("Using JWT callback");
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    session: async ({ session, user, token }) => {
      session.user.id = user.id;
      session.user.stripeCustomerId = user.stripeCustomerId;
      session.user.isActive = user.isActive;
      session.user.subscriptionID = user.subscriptionID;
      session.user.status = user.status;
      session.user.trialEnd = user.trialEnd;
      session.user.newUser = user.newUser;
      session.user.studiedTime = user.studiedTime;
      const userAccount = await db.account.findFirst({
        where: {
          userId: user.id,
        },
      });

      // const [googleAccount] = await db.account.findMany({
      //   where: { userId: user.id, provider: "google" },
      // });

      // let accessToken = "";
      // if (userAccount) {
      //   accessToken = userAccount.access_token!;
      // }
      // if (userAccount) {
      //   accessToken = userAccount.access_token!;
      //   if (Date.now() > userAccount.refresh_token_expires_in!) {
      //     const newRefreshToken = await refreshAccessToken(userAccount);
      //     accessToken = newRefreshToken;
      //   }
      // }

      if (
        userAccount?.expires_at &&
        userAccount?.expires_at * 1000 < Date.now()
      ) {
        // If the access token has expired, try to refresh it
        try {
          // https://accounts.google.com/.well-known/openid-configuration
          // We need the `token_endpoint`.
          console.log("Before response");
          const response = await fetch("https://oauth2.googleapis.com/token", {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
              client_id: process.env.GOOGLE_CLIENT_ID!,
              client_secret: process.env.GOOGLE_CLIENT_SECRET!,
              grant_type: "refresh_token",
              refresh_token: userAccount.refresh_token!,
            }),
            method: "POST",
          });
          console.log("After response");

          const responseTokens = await response.json();

          if (!response.ok) throw responseTokens;

          await db.account.update({
            where: { id: userAccount.id },
            data: {
              access_token: responseTokens.access_token,
              expires_at: Math.floor(
                // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
                Date.now() / 1000 + responseTokens.expires_in,
              ),
              refresh_token:
                responseTokens.refresh_token ?? userAccount.refresh_token,
            },
          });
        } catch (error) {
          console.error("Error refreshing access token", error);
          // The error property can be used client-side to handle the refresh token error
          session.error = "RefreshAccessTokenError";
        }
      }
      // session.accessToken = accessToken;
      return session;
    },
  },
};

export const getServerAuthSession = (ctx: {
  req: GetServerSidePropsContext["req"];
  res: GetServerSidePropsContext["res"];
}) => {
  return getServerSession(ctx.req, ctx.res, authOptions);
};

export default NextAuth(authOptions);
