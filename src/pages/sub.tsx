import { signOut, useSession } from "next-auth/react";
import { SubscriptionCard } from "../components/SubscriptionCard";
import { StripePricingTable } from "~/components/StripePricingTable";

export const subscription = [
  {
    planType: "Etud.ai subscription",
    price: "€20",
    priceId: "price_1Phcd4Ims4WQSZxhpIlwOEKx,
    
  },
];

export default function Page() {
  const { data: session } = useSession();

  return (
    <div className="m-auto flex w-fit flex-col justify-center">
      <h1 className="my-6 text-2xl">Signed in as {session?.user?.name}</h1>
      <div className="grid gap-2 lg:grid-cols-3">
        {/* {subscription.map((sub, i) => (
          <SubscriptionCard
            key={i}
            planType={sub.planType}
            price={sub.price}
            priceId={sub.priceId}
          />
        ))} */}
        <StripePricingTable />
      </div>
      <button className="mt-4 border p-2 text-white" onClick={() => signOut()}>
        Sign Out
      </button>
    </div>
  );
}
