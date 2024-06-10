import { NextRequest, NextResponse } from "next/server";
import { db } from "~/server/db";
import { stripe } from "~/server/stripe";
import Stripe from "stripe";
import { getServerSession } from "next-auth";
import { authOptions } from "~/server/auth";
import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const session = await getServerSession(req, res, authOptions);
    console.log("Made it to the cancel subscription handler");
    if (!session?.user) {
      return res.status(401).json({
        error: {
          code: "no-access",
          message: "You are not signed in.",
        },
      });
    }
    const stripeSubscriptionId = session.user.subscriptionID;

    const subscription = await stripe.subscriptions.update(
      stripeSubscriptionId,
      {
        cancel_at_period_end: true,
        // metadata : {payingUserEmail : session.user?.email!}
      },
    );

    return res.status(200).json(subscription);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: {
        code: "stripe-error",
        message: "Could not cancel subscription",
      },
    });
  }
}
