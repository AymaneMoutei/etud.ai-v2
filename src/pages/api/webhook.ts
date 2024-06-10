import { NextApiRequest, NextApiResponse } from "next";
import { db } from "~/server/db";
import { stripe } from "~/server/stripe";
import Stripe from "stripe";
import getRawBody from "raw-body";

const webhookSecret: string = process.env.STRIPE_WEBHOOK_SECRET!;

export const config = {
  api: {
    bodyParser: false, // Disable body parsing, so we can use raw-body
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "POST") {
    let event: Stripe.Event;

    try {
      const buf = await getRawBody(req);
      const sig = req.headers["stripe-signature"];

      event = stripe.webhooks.constructEvent(buf, sig!, webhookSecret);

      // console.log("✅ Success:", event.id);

      // getting to the data we want from the event
      const subscription = event.data.object as Stripe.Subscription;
      // console.log("🔔 subscription", subscription);
      // console.log("🔔 customer", subscription.customer);
      const subscriptionId = subscription.id;

      switch (event.type) {
        case "customer.subscription.created":
          console.log("🔔 Subscription created", subscription.status);
          await db.user.update({
            where: {
              stripeCustomerId: subscription.customer as string,
            },
            data: {
              subscriptionID: subscriptionId,
            },
          });
          break;
        case "customer.subscription.updated":
          console.log("🔔 Subscription updated", subscription.status);
          if (subscription.status === "active") {
            await db.user.update({
              where: {
                stripeCustomerId: subscription.customer as string,
              },
              data: {
                status: "active",
                isActive: true,
              },
            });
          } else if (
            subscription.status === "incomplete_expired" ||
            subscription.status === "canceled" ||
            subscription.status === "unpaid"
          ) {
            await db.user.update({
              where: {
                stripeCustomerId: subscription.customer as string,
              },
              data: {
                status: "inactive",
                isActive: false,
                subscriptionID: null,
              },
            });
          } else {
            await db.user.update({
              where: {
                stripeCustomerId: subscription.customer as string,
              },
              data: {
                status: "retrying",
                isActive: true,
              },
            });
          }
          break;
        case "customer.subscription.paused":
          console.log("🔔 Subscription paused", subscription.status);
          await db.user.update({
            where: {
              stripeCustomerId: subscription.customer as string,
            },
            data: {
              status: "inactive",
              isActive: false,
              subscriptionID: null,
            },
          });
          break;
        case "customer.subscription.resumed":
          console.log("🔔 Subscription resumed", subscription.status);
          if (subscription.status === "active") {
            await db.user.update({
              where: {
                stripeCustomerId: subscription.customer as string,
              },
              data: {
                status: "active",
                isActive: true,
              },
            });
          }
          break;
        // case "payment_intent.payment_failed":
        //   console.log("🔔 Payment failed", subscription.status);
        //   await db.user.update({
        //     where: {
        //       stripeCustomerId: subscription.customer as string,
        //     },
        //     data: {
        //       status: "inactive",
        //       isActive: false,
        //     },
        //   });
        //   break;
        case "customer.subscription.deleted":
          console.log("🔔 Subscription deleted", subscription.status);
          await db.user.update({
            where: {
              stripeCustomerId: subscription.customer as string,
            },
            data: {
              status: "inactive",
              isActive: false,
              subscriptionID: null,
            },
          });
          break;
        default:
          console.warn(`🤷‍♀️ Unhandled event type: ${event.type}`);
          break;
      }

      // Return a response to acknowledge receipt of the event.
      return res.json({ received: true });
    } catch (err) {
      console.error(
        `❌ Error message: ${err instanceof Error ? err.message : err}`,
      );
      res
        .status(400)
        .send(`Webhook Error: ${err instanceof Error ? err.message : err}`);
      return;
    }
  } else {
    res.setHeader("Allow", "POST");
    res.status(405).end("Method Not Allowed");
  }
}

// import { db } from "~/server/db";
// import { stripe } from "~/server/stripe";
// import Stripe from "stripe";

// const webhookSecret: string = process.env.STRIPE_WEBHOOK_SECRET!;

// export default async function handler(req, res) {
//   try {
//     console.log("🔔 Webhook received!");
//     const buf = await req.body;
//     console.log("🔔 buf", buf);
//     const sig = req.headers["stripe-signature"];
//     console.log("🔔 sig", sig);

//     let event: Stripe.Event;

//     try {
//       event = stripe.webhooks.constructEvent(buf, sig, webhookSecret);
//       console.log("🔔 Event constructed:", event);
//     } catch (err) {
//       const errorMessage = err instanceof Error ? err.message : "Unknown error";
//       // On error, log and return the error message.
//       if (err! instanceof Error) console.log(err);
//       console.log(`❌ Error message: ${errorMessage}`);
//       return res.status(400).send(`Webhook Error: ${errorMessage}`);
//     }

//     // Successfully constructed event.
//     console.log("✅ Success:", event.id);

//     // getting to the data we want from the event
//     const subscription = event.data.object as Stripe.Subscription;
//     const subscriptionId = subscription.id;

//     console.log("🔔 Event type:", event.type);

//     switch (event.type) {
//       case "customer.subscription.created":
//         await db.user.update({
//           where: {
//             stripeCustomerId: subscription.customer as string,
//           },
//           data: {
//             isActive: true,
//             subscriptionID: subscriptionId,
//           },
//         });
//         break;
//       case "customer.subscription.deleted":
//         await db.user.update({
//           where: {
//             stripeCustomerId: subscription.customer as string,
//           },
//           data: {
//             isActive: false,
//           },
//         });
//         break;

//       default:
//         console.warn(`🤷‍♀️ Unhandled event type: ${event.type}`);
//         break;
//     }

//     // Return a response to acknowledge receipt of the event.
//     return res.json({ received: true });
//   } catch (err) {
//     console.log("Err", err);
//     res.status(400).send("Webhook Error: Invalid payload");
//     // return NextResponse.json(
//     //   {
//     //     error: {
//     //       message: `Method Not Allowed`,
//     //     },
//     //   },
//     //   { status: 405 },
//     // ).headers.set("Allow", "POST");
//   }
// }
