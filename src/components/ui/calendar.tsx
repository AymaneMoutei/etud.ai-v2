import { format, startOfWeek, addDays, addWeeks, subWeeks } from "date-fns";
import React from "react";
import { LeftChevron, RightChevron } from "./icons";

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
  const navigateWeek = (direction: string) => {
    const newDate =
      direction === "next"
        ? addWeeks(currentDate, 1)
        : subWeeks(currentDate, 1);
    setCurrentDate(newDate);
  };

  return (
    <div className="w-full bg-white px-4 py-6 rounded-xl shadow-lg flex items-center justify-between mb-8 gap-5 lg:gap-10">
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
          return (
            <div
              key={i}
              className="flex flex-col items-center justify-center p-2 py-3 w-12 rounded-lg cursor-pointer hover:bg-gray-100 transition-all duration-150"
              onClick={() => {
                setSelectedDate(addDays(currentDate, i));
              }}
              style={{
                backgroundColor:
                  selectedDate.getFullYear() +
                    "/" +
                    (selectedDate.getMonth() + 1) +
                    "/" +
                    selectedDate.getDate() ===
                  addDays(currentDate, i).getFullYear() +
                    "/" +
                    (addDays(currentDate, i).getMonth() + 1) +
                    "/" +
                    addDays(currentDate, i).getDate()
                    ? "#0C058A"
                    : "transparent",
                color:
                  selectedDate.getFullYear() +
                    "/" +
                    (selectedDate.getMonth() + 1) +
                    "/" +
                    selectedDate.getDate() ===
                  addDays(currentDate, i).getFullYear() +
                    "/" +
                    (addDays(currentDate, i).getMonth() + 1) +
                    "/" +
                    addDays(currentDate, i).getDate()
                    ? "white"
                    : "black",
              }}
            >
              <p className="text-sm">
                {format(addDays(currentDate, i), "eee")}
              </p>
              <p className="text-sm">{format(addDays(currentDate, i), "dd")}</p>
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
  );
};

export default Calendar;
