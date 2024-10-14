import Head from "next/head";
import React from "react";
import LeftSideBar from "../components/ui/left-sidebar";
import RightSideBar from "../components/ui/right-sidebar";
import { GetServerSidePropsContext, InferGetServerSidePropsType } from "next";
import { getSession, signIn, useSession } from "next-auth/react";
import HeaderMobile from "../components/ui/header-mobile";
import Calendar from "../components/ui/calendar";
import { startOfWeek } from "date-fns";
import { Loading } from "../components/ui/Loading";
import { CenterHeader } from "../components/ui/Center-header";
import { EdnGPT } from "../components/ui/EdnGPT";
import { TasksCalendar } from "../components/ui/TasksCalendar";
import { AppWrapper } from "../components/ui/AppWrapper";
import { MidWrapper } from "../components/ui/MidWrapper";
import { MobileView } from "../components/ui/MobileView";
import { useRouter } from "next/router";
import { Analytics } from "@vercel/analytics/react"

export default function Home({
  user,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [events, setEvents] = React.useState<any[]>([]);
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [currentDate, setCurrentDate] = React.useState(
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );

  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const handleResize = () => {
      setIsVisible(window.innerWidth >= 1100);
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  React.useEffect(() => {
    if (session?.error === "RefreshAccessTokenError") {
      void signIn();
    }
  }, [session]);

  // Fetch calendar data asynchronously after component mounts
  React.useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch("/api/calendar", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // Include credentials for authentication
        });

        if (!res.ok) {
          throw new Error(`Error fetching events: ${res.statusText}`);
        }

        const eventsData = await res.json();

        if (eventsData.message || eventsData.error) {
          setEvents([]);
        } else {
          const formattedEvents = eventsData.map((event: any) => ({
            Id: event.id,
            Subject: event.summary,
            StartTime: event.start.dateTime || event.start.date,
            EndTime: event.end.dateTime || event.end.date,
          }));
          setEvents(formattedEvents);
        }
      } catch (error) {
        console.error("Error fetching events:", error);
        setEvents([]);
      }
    };

    if (status === "authenticated") {
      fetchEvents();
    }
  }, [status]);

  if (status === "loading" || !user) {
    return <Loading />;
  }

  if (!isVisible) {
    return <MobileView />;
  }

  return (
    <>
      <Head>
        <title>Etud.ai</title>
        <meta
          name="description"
          content="Etud.ai is a web application that helps students organize their academic life."
        />
      </Head>
      <AppWrapper>
        <LeftSideBar events={events} setEvents={setEvents} />
        <MidWrapper>
          <HeaderMobile />
          <CenterHeader
            selectedDate={selectedDate}
            currentDate={currentDate}
            setSelectedDate={setSelectedDate}
            setCurrentDate={setCurrentDate}
          />
          <Calendar
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            currentDate={currentDate}
            setCurrentDate={setCurrentDate}
          />
          <EdnGPT />
          <Analytics/>
          <TasksCalendar events={events} />
        </MidWrapper>
        <RightSideBar user={user} />
      </AppWrapper>
    </>
  );
}

// Remove the calendar fetching logic from getServerSideProps
export const getServerSideProps = async (
  context: GetServerSidePropsContext,
) => {
  const session = await getSession(context);

  if (!session) {
    return {
      redirect: {
        destination: "/auth/signin",
        permanent: false,
      },
    };
  }

  if (session.user.newUser) {
    return {
      redirect: {
        destination: "/onboarding",
        permanent: false,
      },
    };
  }

  if (
    (session.user.status === "trial" &&
      session.user.trialEnd &&
      new Date(session.user.trialEnd) < new Date()) ||
    session.user.status === "inactive"
  ) {
    return {
      redirect: {
        destination: "/subscribe",
        permanent: false,
      },
    };
  }

  return {
    props: {
      user: session.user,
    },
  };
};
