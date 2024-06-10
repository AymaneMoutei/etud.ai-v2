import { createContext, ReactNode, useContext, useState } from "react";

interface TimerContextType {
  timeLeft: number | null;
  setTimeLeft: (value: number | ((prevTime: number) => number)) => void;
  activeMode: "pomodoro" | "shortBreak" | "longBreak";
  setActiveMode: (mode: TimerContextType["activeMode"]) => void;
  durations: {
    pomodoro: number | null;
    shortBreak: number | null;
    longBreak: number | null;
  };
  setDurations: (durations: TimerContextType["durations"]) => void;
}

const defaultValues: TimerContextType = {
  timeLeft: null,
  setTimeLeft: () => {},
  activeMode: "pomodoro",
  setActiveMode: () => {},
  durations: { pomodoro: null, shortBreak: null, longBreak: null },
  setDurations: () => {},
};

const TimerContext = createContext<TimerContextType>(defaultValues);

export const useTimer = () => useContext(TimerContext);

export const TimerProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [timeLeft, setTimeLeft] = useState(defaultValues.timeLeft);
  const [activeMode, setActiveMode] = useState(defaultValues.activeMode);
  const [durations, setDurations] = useState(defaultValues.durations);

  return (
    <TimerContext.Provider
      value={{
        timeLeft,
        setTimeLeft,
        activeMode,
        setActiveMode,
        durations,
        setDurations,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
};
