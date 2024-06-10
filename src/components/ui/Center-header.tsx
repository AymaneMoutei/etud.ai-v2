import { DateTimeFormatOptions } from "../../lib/types";
import { format, startOfWeek, addDays, addWeeks, subWeeks } from "date-fns";
import { LeftArrow, RightArrow } from "./icons";
import React from "react";

const options: DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
};

export const CenterHeader = ({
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
  const [time, setTime] = React.useState("");

  React.useEffect(() => {
    function updateTime() {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, "0");
      const formattedTime = `${hours}:${minutes}`;
      setTime(formattedTime);
    }

    const intervalId = setInterval(updateTime, 1000);

    const visibilityChangeHandler = () => {
      if (!document.hidden) {
        updateTime();
      }
    };

    document.addEventListener("visibilitychange", visibilityChangeHandler);

    updateTime();

    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", visibilityChangeHandler);
    };
  }, []);
  return (
    <div className="mb-8 flex flex-row items-center justify-between">
      <p className="text-xl font-medium">Mes tâches</p>
      <p className="text-4xl font-semibold" id="clock">
        {time}
      </p>
      <div className="flex flex-row items-center gap-4 text-lg font-medium">
        {selectedDate.toLocaleDateString("en-US", options)}
        <div className="flex flex-row gap-1">
          <div
            onClick={() => {
              setSelectedDate(
                new Date(selectedDate.setDate(selectedDate.getDate() - 1)),
              );
              setCurrentDate(startOfWeek(selectedDate, { weekStartsOn: 1 }));
            }}
            className="flex h-4 cursor-pointer items-center justify-center border-[1px] border-gray-200 bg-white px-2 shadow-md transition-all duration-150 hover:bg-gray-100"
          >
            <LeftArrow />
          </div>
          <div
            onClick={() => {
              setSelectedDate(
                new Date(selectedDate.setDate(selectedDate.getDate() + 1)),
              );
              setCurrentDate(startOfWeek(selectedDate, { weekStartsOn: 1 }));
            }}
            className="flex h-4 cursor-pointer items-center justify-center border-[1px] border-gray-200 bg-white px-2 shadow-md transition-all duration-150 hover:bg-gray-100"
          >
            <RightArrow />
          </div>
        </div>
      </div>
    </div>
  );
};
