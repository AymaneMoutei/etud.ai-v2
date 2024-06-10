import React, { useEffect } from "react";

export const StripePricingTable = () => {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/v3/pricing-table.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);
  return React.createElement("stripe-pricing-table", {
    "pricing-table-id": "prctbl_1PPX4aJqvwobL8pVN8PpuYLF",
    "publishable-key":
      "pk_test_51PP6uQJqvwobL8pVb1YyO3dmjjKoh35eOqpsAXwJYgqxTMr4zyq2T8PxuDqDyXPo56NQWhpDylHtDcNJvUkJ34iA00iZERchn7",
  });
};
