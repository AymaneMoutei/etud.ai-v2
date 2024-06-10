import React, { useEffect, useRef } from "react";
import {
  ScheduleComponent,
  Day,
  Week,
  WorkWeek,
  Month,
  Agenda,
  Inject,
} from "@syncfusion/ej2-react-schedule";

function onEventRendered(args) {
  args.element.style.backgroundColor =
    colors[stringToNumber(args.data.Subject)];
}

export const TasksCalendar = ({ events }: { events: any }) => {
  // const [key, setKey] = React.useState(0);

  // const scheduleRef = useRef<ScheduleComponent | null>(null);

  // useEffect(() => {
  //   setKey((prevKey) => prevKey + 1);
  //   if (scheduleRef.current) {
  //     scheduleRef.current.eventSettings.dataSource = events;
  //     scheduleRef.current.refresh();
  //   }
  // }, [events]);

  return (
    <div className="mb-8 flex flex-col gap-4">
      <p className="text-xl font-medium">Tâches</p>
      <ScheduleComponent
        // key={key}
        // ref={scheduleRef}
        selectedDate={new Date()}
        eventSettings={{
          dataSource: events,
        }}
        height={500}
        eventRendered={onEventRendered}
      >
        <Inject services={[Day, Week, WorkWeek, Month, Agenda]} />
      </ScheduleComponent>
    </div>
  );
  // return (
  //   <div className="mb-8 flex flex-col gap-4">
  //     <p className="text-xl font-medium">Tâches</p>
  //     <ScheduleComponent
  //       selectedDate={new Date()}
  //       eventSettings={{
  //         dataSource: events,
  //       }}
  //       height={500}
  //       eventRendered={onEventRendered}
  //     >
  //       <Inject services={[Day, Week, WorkWeek, Month, Agenda]} />
  //     </ScheduleComponent>
  //   </div>
  // );
};

const colorPairs = [
  { backgroundColor: "#FEE2E2", textColor: "#F87171" },
  { backgroundColor: "#D1FAE5", textColor: "#34D399" },
  { backgroundColor: "#DBEAFE", textColor: "#60A5FA" },
  { backgroundColor: "#FEF3C7", textColor: "#FBBF24" },
  { backgroundColor: "#ecfccb", textColor: "#84cc16" },
  { backgroundColor: "#ccfbf1", textColor: "#14b8a6" },
  { backgroundColor: "#ede9fe", textColor: "#8b5cf6" },
  { backgroundColor: "#fce7f3", textColor: "#ec4899" },
  { backgroundColor: "#000000", textColor: "#ffffff" },
];
const colors = [
  "#F87171",
  "#34D399",
  "#60A5FA",
  "#FBBF24",
  "#84cc16",
  "#14b8a6",
  "#8b5cf6",
  "#ec4899",
];

function hashString(inputString: string): number {
  let hash = 0;
  for (let i = 0; i < inputString.length; i++) {
    const char = inputString.charCodeAt(i);
    hash = (hash << 5) - hash + char;
  }
  return hash;
}

function stringToNumber(inputString: string): number {
  const hashValue: number = hashString(inputString);

  const number: number = Math.abs(hashValue) % 8;

  return number;
}
