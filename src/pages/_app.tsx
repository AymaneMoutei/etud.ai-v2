import { GeistSans } from "geist/font/sans";
import { type Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { type AppType } from "next/app";
import { NextUIProvider } from "@nextui-org/react";
import { api } from "~/utils/api";
import { registerLicense } from "@syncfusion/ej2-base";
import { TimerProvider } from "../components/timer/TimerContext";
import { Toaster } from "react-hot-toast";
import "~/styles/globals.css";

registerLicense(
  "Ngo9BigBOggjHTQxAR8/V1NBaF5cXmZCekx0THxbf1x0ZFdMZV1bRH5PMyBoS35RckVnW31ecnFURmhcVkx3",
);

const MyApp: AppType<{ session: Session | null }> = ({
  Component,
  pageProps: { session, ...pageProps },
}) => {
  return (
    <NextUIProvider>
      <TimerProvider>
        <SessionProvider session={session}>
          {/* <main className={GeistSans.className}> */}
          <Toaster />
          <Component {...pageProps} />
          {/* </main> */}
        </SessionProvider>
      </TimerProvider>
    </NextUIProvider>
  );
};

export default api.withTRPC(MyApp);
