import { get } from "http";
import { z } from "zod";

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const userRouter = createTRPCRouter({
  getUser: protectedProcedure.query(async ({ ctx }) => {
    try {
      const user = await ctx.db.user.findFirst({
        where: { id: ctx.session.user.id },
      });
      if (!user) {
        throw new Error("User not found");
      }
      return user;
    } catch (error) {
      console.error("API Error:", error);
      throw new Error("An error occurred");
    }
  }),
  startTrial: protectedProcedure.input(z.number()).mutation(async ({ ctx }) => {
    try {
      await ctx.db.user.update({
        where: { id: ctx.session.user.id },
        data: {
          isActive: true,
          status: "trial",
          trialEnd: new Date(new Date().setDate(new Date().getDate() + 3)),
          newUser: false,
        },
      });
      return true;
    } catch (error) {
      console.error("API Error:", error);
      throw new Error("An error occurred");
    }
  }),
});
