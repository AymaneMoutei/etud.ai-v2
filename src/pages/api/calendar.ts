import { google } from "googleapis";
import { getServerSession } from "next-auth";
import { getSession } from "next-auth/react";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "~/server/auth";
import { db } from "~/server/db";

export default async function handler(req, res) {
  const session = await getSession({ req });

  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const userAccount = await db.account.findFirst({
    where: {
      userId: session.user.id,
    },
  });

  const auth = new google.auth.OAuth2();
  auth.setCredentials({
    access_token: userAccount?.access_token,
    refresh_token: userAccount?.refresh_token,
  });

  const calendar = google.calendar({ version: "v3", auth });
  try {
    const { data } = await calendar.events.list({
      calendarId: "primary",
      timeMax: new Date(
        new Date().setDate(new Date().getDate() + 30),
      ).toISOString(),
      timeMin: new Date(
        new Date().setDate(new Date().getDate() - 30),
      ).toISOString(),
      showDeleted: false,
      singleEvents: true,
      orderBy: "startTime",
    });

    res.status(200).json(data.items);
  } catch (error) {
    console.error("API Error:", error);
    res.status(error.code).json({ message: error.message });
  }
}
