import { google } from "googleapis";
import { getServerSession } from "next-auth/next";
import { NextApiRequest, NextApiResponse } from "next";
import { authOptions } from "~/server/auth"; // Adjust the path as needed
import { db } from "~/server/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // Adjust this based on your session.user properties
  const userId = session.user.id; // Or session.user.userId, or session.user.email

  if (!userId) {
    return res.status(400).json({ message: "User ID not found in session" });
  }

  const userAccount = await db.account.findFirst({
    where: {
      userId: userId,
    },
  });

  if (!userAccount) {
    return res.status(404).json({ message: "User account not found" });
  }

  const auth = new google.auth.OAuth2();
  auth.setCredentials({
    access_token: userAccount.access_token,
    refresh_token: userAccount.refresh_token,
  });

  const calendar = google.calendar({ version: "v3", auth });

  try {
    const { data } = await calendar.events.list({
      calendarId: "primary",
      timeMax: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
      timeMin: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString(),
      showDeleted: false,
      singleEvents: true,
      orderBy: "startTime",
    });

    res.status(200).json(data.items);
  } catch (error: any) {
    console.error("API Error:", error);

    if (error.code === 401 || error.code === 403) {
      try {
        const newTokens = await auth.refreshAccessToken();
        const tokens = newTokens.credentials;
        /*
        await db.account.update({
          where: { userId: userId },
          data: {
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token || userAccount.refresh_token,
            expires_at: tokens.expiry_date ? Math.floor(tokens.expiry_date / 1000) : null,
          },
        });
        */

        auth.setCredentials({
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
        });

        const { data } = await calendar.events.list({
          calendarId: "primary",
          timeMax: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
          timeMin: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString(),
          showDeleted: false,
          singleEvents: true,
          orderBy: "startTime",
        });

        res.status(200).json(data.items);
      } catch (refreshError: any) {
        console.error("Token Refresh Error:", refreshError);
        res.status(500).json({ message: "Failed to refresh access token" });
      }
    } else {
      res.status(500).json({ message: error.message });
    }
  }
}
