import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";
import { google } from "googleapis";

const SERVER_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://etud-ai.vercel.app";

export const calendarRouter = createTRPCRouter({
  getEvents: protectedProcedure.query(async ({ ctx }) => {
    const userAccount = await ctx.db.account.findFirst({
      where: {
        userId: ctx.session.user.id,
      },
    });
    const auth = new google.auth.OAuth2();
    auth.setCredentials({
      access_token: userAccount?.access_token,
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
    } catch (error) {
      console.error("API Error:", error);
      throw new Error("An error occurred");
    }
  }),
  createEvent: protectedProcedure
    .input(
      z.object({
        courseTitle: z.string().min(1),
        courseDescription: z.string(),
        startDate: z.date(),
        endDate: z.date(),
        recurrence: z.array(z.string()).optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const userAccount = await ctx.db.account.findFirst({
        where: {
          userId: ctx.session.user.id,
        },
      });
      try {
        const event = {
          summary: input.courseTitle,
          description: input.courseDescription,
          start: {
            dateTime: input.startDate.toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          end: {
            dateTime: input.endDate.toISOString(),
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          recurrence:
            input.recurrence && input.recurrence.length > 0
              ? input.recurrence
              : undefined,
        };
        const data = await fetch(
          "https://www.googleapis.com/calendar/v3/calendars/primary/events",
          {
            method: "POST",
            headers: {
              Authorization: "Bearer " + userAccount?.access_token,
            },
            body: JSON.stringify(event),
          },
        );

        const response = await data.json();
        if (response.error) {
          throw new Error(
            response.error.message
              ? (response.error.message as string)
              : "An error occurred",
          );
        }
        const newEvent = {
          Id: response.id,
          Subject: response.summary,
          StartTime: response.start.dateTime || response.start.date,
          EndTime: response.end.dateTime || response.end.date,
        };
        return newEvent;
      } catch (error) {
        console.error("API Error:", error);
        throw new Error("An error occurred");
      }
    }),
});
