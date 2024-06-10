import { db } from "~/server/db";
import { stripe } from "~/server/stripe";
import Stripe from "stripe";
import { AuthOptions, getServerSession } from "next-auth";
import { getSession } from "next-auth/react";
import { authOptions } from "~/server/auth";
import { IncomingMessage, ServerResponse } from "http";
import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { body } = req;

  console.log("Made it to the checkout session handler");

  const session = await getServerSession(req, res, authOptions);
  // const session = await getSession({ req });
  console.log("Got the session", session?.user);

  if (!session?.user) {
    return res.status(401).json({
      error: {
        code: "no-access",
        message: "You are not signed in.",
      },
    });
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: session.user.stripeCustomerId,
    line_items: [
      {
        price: body,
        quantity: 1,
      },
    ],
    success_url:
      process.env.NEXT_PUBLIC_WEBSITE_URL + `?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: process.env.NEXT_PUBLIC_WEBSITE_URL,
    subscription_data: {
      metadata: {
        payingUserId: session.user.id,
      },
      // trial_period_days: 14,
    },
  });
  if (!checkoutSession.url) {
    return res.status(500).json({
      error: {
        code: "stripe-error",
        message: "Could not create checkout session",
      },
    });
  }
  return res.status(200).json({ session: checkoutSession });
}
