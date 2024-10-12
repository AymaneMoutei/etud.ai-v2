import {
  format,
  addDays,
  addWeeks,
  subWeeks,
} from "date-fns";
import React, { useEffect, useState } from "react";
import { LeftChevron, RightChevron } from "./icons";

interface Event {
  id: string;
  subject: string;
  startTime: string;
  endTime: string;
}

const Calendar = ({
  selectedDate,
  setSelectedDate,
  currentDate,
  setCurrentDate,
}: {
  selectedDate: Date;
  setSelectedDate: React.Dispatch<React.SetStateAction<Date>>;
  currentDate: Date;
  setCurrentDate: React.Dispatch<React.SetStateAction<Date>>;
}) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const navigateWeek = (direction: string) => {
    const newDate =
      direction === "next"
        ? addWeeks(currentDate, 1)
        : subWeeks(currentDate, 1);
    setCurrentDate(newDate);
  };

  useEffect(() => {
    // Fetch events asynchronously after component mounts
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
            id: event.Id,
            subject: event.Subject,
            startTime: event.StartTime,
            endTime: event.EndTime,
          }));
          setEvents(formattedEvents);
        }
      } catch (error) {
        console.error("Error fetching events:", error);
        setEvents([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Function to check if a date is the selected date
  const isSelectedDate = (date: Date) => {
    return selectedDate.toDateString() === date.toDateString();
  };

  return (
    <div className="w-full bg-white px-4 py-6 rounded-xl shadow-lg flex flex-col items-center mb-8 gap-5 lg:gap-10">
      <div className="flex items-center justify-between w-full">
        <div
          className="cursor-pointer"
          onClick={() => {
            navigateWeek("previous");
          }}
        >
          <LeftChevron />
        </div>
        <div className="flex flex-row justify-between w-full items-center max-w-[600px]">
          {[...Array(7)].map((_, i) => {
            const date = addDays(currentDate, i);
            const isSelected = isSelectedDate(date);

            return (
              <div
                key={i}
                className={`flex flex-col items-center justify-center p-2 py-3 w-12 rounded-lg cursor-pointer hover:bg-gray-100 transition-all duration-150 ${
                  isSelected ? "bg-blue-900 text-white" : "text-black"
                }`}
                onClick={() => {
                  setSelectedDate(date);
                }}
              >
                <p className="text-sm">{format(date, "eee")}</p>
                <p className="text-sm">{format(date, "dd")}</p>
              </div>
            );
          })}
        </div>
        <div
          className="cursor-pointer"
          onClick={() => {
            navigateWeek("next");
          }}
        >
          <RightChevron />
        </div>
      </div>

      {/* Display loading state or events */}
      {isLoading ? (
        <div>Loading events...</div>
      ) : (
        <div className="w-full mt-4">
          {/* Filter events for the selected date */}
          {events
            .filter((event) => {
              const eventDate = new Date(event.startTime);
              return isSelectedDate(eventDate);
            })
            .map((event) => (
              <div key={event.id} className="event-item mb-2 p-2 bg-gray-100 rounded">
                <p className="font-semibold">{event.subject}</p>
                <p className="text-sm text-gray-600">
                  {format(new Date(event.startTime), "hh:mm a")} -{" "}
                  {format(new Date(event.endTime), "hh:mm a")}
                </p>
              </div>
            ))}
          {/* Show a message if there are no events for the selected date */}
          {events.filter((event) => {
            const eventDate = new Date(event.startTime);
            return isSelectedDate(eventDate);
          }).length === 0 && (
            <p className="text-gray-500">No events for this date.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Calendar;
