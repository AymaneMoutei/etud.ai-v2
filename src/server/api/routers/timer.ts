import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";
import { google } from "googleapis";

export const timerRouter = createTRPCRouter({
  updateStudiedTime: protectedProcedure
    .input(
      z.array(
        z.object({
          date: z.date(),
          time: z.number(),
        }),
      ),
    )
    .mutation(async ({ input, ctx }) => {
      try {
        await ctx.db.user.update({
          where: {
            id: ctx.session.user.id,
          },
          data: {
            studiedTime: input,
          },
        });
      } catch (error) {
        console.error(error);
        throw new Error("Failed to update time studied");
      }
    }),
});
