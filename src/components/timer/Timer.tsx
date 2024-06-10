import React, { useEffect, useState } from "react";
import { useTimer } from "./TimerContext";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { Button, Input } from "@nextui-org/react";
import { FullscreenIcon, PauseIcon, PlayIcon, SettingsIcon } from "../ui/icons";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalContent,
  useDisclosure,
  Tabs,
  Tab,
} from "@nextui-org/react";
import { api } from "~/utils/api";

interface DurationConfig {
  POMODORO_MAX_MINUTES: number;
  SHORT_BREAK_MAX_MINUTES: number;
  LONG_BREAK_MAX_MINUTES: number;
}

interface Durations {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
}

const MAX_DURATIONS: DurationConfig = {
  POMODORO_MAX_MINUTES: 720,
  SHORT_BREAK_MAX_MINUTES: 720,
  LONG_BREAK_MAX_MINUTES: 720,
};

const Timer = ({
  studiedTime,
  setStudiedTime,
}: {
  studiedTime: {
    date: Date;
    time: number;
  }[];
  setStudiedTime: React.Dispatch<
    React.SetStateAction<
      {
        date: Date;
        time: number;
      }[]
    >
  >;
}) => {
  const { mutate: updatedStudiedTime } =
    api.timer.updateStudiedTime.useMutation();
  const {
    timeLeft,
    setTimeLeft,
    activeMode,
    setActiveMode,
    durations,
    setDurations,
  } = useTimer();
  const [isRunning, setIsRunning] = useState(false);
  const {
    isOpen: isSettingsOpen,
    onOpen: onOpenSettings,
    onOpenChange: onOpenSettingsChange,
  } = useDisclosure();
  const {
    isOpen: isFullscreenOpen,
    onOpen: onOpenFullscreen,
    onOpenChange: onOpenFullscreenChange,
  } = useDisclosure();
  const [tempTimeLeft, setTempTimeLeft] = useState(timeLeft);
  const [tempActiveMode, setTempActiveMode] = useState(activeMode);
  const [tempDurations, setTempDurations] = useState(durations);
  const [timerSettingsErrors, setTimerSettingsErrors] = useState(false);

  useEffect(() => {
    const settings = localStorage.getItem("pomodoro-settings");
    if (settings) {
      const parsedSettings = JSON.parse(settings);
      setActiveMode(parsedSettings.activeMode);
      setDurations(parsedSettings.durations);
      setTimeLeft(parsedSettings.durations[parsedSettings.activeMode]);
      setTempActiveMode(parsedSettings.activeMode);
      setTempDurations(parsedSettings.durations);
      setTempTimeLeft(parsedSettings.durations[parsedSettings.activeMode]);
      return;
    }

    setActiveMode("pomodoro");
    setDurations({
      pomodoro: 1500,
      shortBreak: 300,
      longBreak: 900,
    });
    setTimeLeft(1500);
    setTempActiveMode("pomodoro");
    setTempDurations({
      pomodoro: 1500,
      shortBreak: 300,
      longBreak: 900,
    });
    setTempTimeLeft(1500);
  }, [setActiveMode, setDurations, setTimeLeft]);

  useEffect(() => {
    if (timeLeft === 0) {
      if (activeMode === "pomodoro") {
        console.log("Pomodoro finished, updating studied time");
        const today = new Date();
        const date = today.toISOString().split("T")[0];
        const studiedTimeIndex = studiedTime.findIndex(
          (time) => time.date.toISOString().split("T")[0] === date,
        );
        if (studiedTimeIndex !== -1) {
          const newStudiedTime = [...studiedTime];
          newStudiedTime[studiedTimeIndex].time += durations.pomodoro!;
          setStudiedTime(newStudiedTime);
          console.log("Studied time updated", newStudiedTime);
          updatedStudiedTime(newStudiedTime, {
            onSuccess: () => {
              console.log("Studied time updated successfully");
            },
            onError: (error) => {
              console.error("Failed to update studied time", error);
            },
          });
        } else {
          const newStudiedTime = [
            ...studiedTime,
            { date: today, time: durations.pomodoro! },
          ];
          setStudiedTime(newStudiedTime);
          console.log("Studied time updated", newStudiedTime);
          updatedStudiedTime(newStudiedTime, {
            onSuccess: () => {
              console.log("Studied time updated successfully");
            },
            onError: (error) => {
              console.error("Failed to update studied time", error);
            },
          });
        }
      }
      setIsRunning(false);
      setActiveMode(
        activeMode === "pomodoro"
          ? "shortBreak"
          : activeMode === "shortBreak"
            ? "longBreak"
            : "pomodoro",
      );
      setTimeLeft(
        durations[
          activeMode === "pomodoro"
            ? "shortBreak"
            : activeMode === "shortBreak"
              ? "longBreak"
              : "pomodoro"
        ],
      );
    }
  }, [
    timeLeft,
    setTimeLeft,
    setIsRunning,
    activeMode,
    setActiveMode,
    durations,
  ]);

  useEffect(() => {
    let interval: NodeJS.Timer | undefined;
    if (isRunning) {
      interval = setInterval(() => {
        setTimeLeft((time: number) => Math.max(0, time - 1));
      }, 1000) as unknown as NodeJS.Timer;
    }

    return () => {
      if (interval)
        clearInterval(interval as unknown as ReturnType<typeof setInterval>);
    };
  }, [isRunning, setTimeLeft]);

  function validateDurations(durations: Durations, config: DurationConfig) {
    const isValidDuration = (duration: number, maxMinutes: number) => {
      return !!(duration && duration !== 0 && duration / 60 <= maxMinutes);
    };

    return (
      isValidDuration(durations.pomodoro, config.POMODORO_MAX_MINUTES) &&
      isValidDuration(durations.shortBreak, config.SHORT_BREAK_MAX_MINUTES) &&
      isValidDuration(durations.longBreak, config.LONG_BREAK_MAX_MINUTES)
    );
  }

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = time % 60;
    if (hours > 0) {
      return `${hours}:${minutes < 10 ? "0" : ""}${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    } else {
      return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    }
  };

  return (
    <div className="mb-20 flex flex-col items-center justify-center">
      <div className="mb-2 flex items-center justify-center py-4">
        <div className="flex w-1/2 items-center justify-center text-center font-bold">
          <CircularProgressbar
            value={(timeLeft / durations[activeMode]) * 100}
            text={formatTime(timeLeft)}
            styles={buildStyles({
              textSize: "16px",
              textColor: "#505050",
              pathColor:
                // activeMode === "pomodoro"
                //   ? "#0C058A"
                //   : activeMode === "shortBreak"
                //     ? "green"
                //     : "blue",
                "#0C058A",
              trailColor: "#d6d6d6",
            })}
          />
        </div>
      </div>
      <div className="flex flex-row items-center justify-center gap-6">
        <Button
          className="flex h-8 w-8 min-w-8 items-center justify-center rounded-full border-[1px] border-gray-200 bg-white p-0"
          style={{ boxShadow: "0 0 20px 0 rgba(0,0,0,0.2)" }}
          onClick={onOpenFullscreen}
        >
          <FullscreenIcon className="h-4 w-4" />
        </Button>
        <Button
          onClick={() => setIsRunning(!isRunning)}
          id="start-stop-button"
          className="flex aspect-square h-10 w-10 min-w-10 items-center justify-center rounded-full bg-[#0C058A] p-2"
          style={{ boxShadow: "0 0 20px 0 rgba(12,5,138,0.8)" }}
        >
          {isRunning ? (
            <PauseIcon className="h-4 w-4" />
          ) : (
            <PlayIcon className="h-4 w-4" />
          )}
        </Button>
        <Button
          className="flex h-8 w-8 min-w-8 items-center justify-center rounded-full border-[1px] border-gray-200 bg-white p-0"
          style={{ boxShadow: "0 0 20px 0 rgba(0,0,0,0.2)" }}
          onClick={onOpenSettings}
        >
          <SettingsIcon className="h-4 w-4" />
        </Button>
      </div>
      <Modal isOpen={isSettingsOpen} onClose={onOpenSettingsChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Paramètres du pomodoro</ModalHeader>
              <ModalBody className="flex items-center justify-center">
                <div className="flex flex-col">
                  <p className="mb-2 text-sm text-gray-500">
                    Choisissez une durée
                  </p>
                  <Tabs
                    className="mb-6"
                    aria-label="Mode"
                    selectedKey={tempActiveMode}
                    onSelectionChange={(key) => {
                      setTempActiveMode(
                        key as "pomodoro" | "shortBreak" | "longBreak",
                      );
                      setTempTimeLeft(
                        durations[
                          key as "pomodoro" | "shortBreak" | "longBreak"
                        ],
                      );
                    }}
                  >
                    <Tab key="pomodoro" value="pomodoro" title="Pomodoro" />
                    <Tab
                      key="shortBreak"
                      value="shortBreak"
                      title="Short Break"
                    />
                    <Tab key="longBreak" value="longBreak" title="Long Break" />
                  </Tabs>
                  <label htmlFor="pomodoro" className="mb-2 text-xs">
                    Pomodoro
                  </label>
                  <Input
                    type="number"
                    id="pomodoro"
                    value={String(tempDurations.pomodoro / 60)}
                    onChange={(e) => {
                      setTempTimeLeft(parseInt(e.target.value) * 60);
                      setTempDurations({
                        ...tempDurations,
                        pomodoro: parseInt(e.target.value) * 60,
                      });
                    }}
                    max={MAX_DURATIONS.POMODORO_MAX_MINUTES}
                    onErrorCapture={() => {
                      setTimerSettingsErrors(false);
                    }}
                    className="mb-4"
                  />
                  <label htmlFor="short-break" className="mb-2 text-xs">
                    Pause courte
                  </label>
                  <Input
                    type="number"
                    id="short-break"
                    value={String(tempDurations.shortBreak / 60)}
                    onChange={(e) => {
                      setTempTimeLeft(parseInt(e.target.value) * 60);
                      setTempDurations({
                        ...tempDurations,
                        shortBreak: parseInt(e.target.value) * 60,
                      });
                    }}
                    max={MAX_DURATIONS.SHORT_BREAK_MAX_MINUTES}
                    className="mb-4"
                  />
                  <label htmlFor="long-break" className="mb-2 text-xs">
                    Pause longue
                  </label>
                  <Input
                    type="number"
                    id="long-break"
                    value={String(tempDurations.longBreak / 60)}
                    onChange={(e) => {
                      setTempTimeLeft(parseInt(e.target.value) * 60);
                      setTempDurations({
                        ...tempDurations,
                        longBreak: parseInt(e.target.value) * 60,
                      });
                    }}
                    max={MAX_DURATIONS.LONG_BREAK_MAX_MINUTES}
                    className="mb-2"
                  />
                </div>
              </ModalBody>
              <ModalFooter>
                <Button
                  isDisabled={!validateDurations(tempDurations, MAX_DURATIONS)}
                  onClick={() => {
                    setActiveMode(tempActiveMode);
                    setDurations(tempDurations);
                    setTimeLeft(tempTimeLeft);
                    setIsRunning(false);
                    localStorage.setItem(
                      "pomodoro-settings",
                      JSON.stringify({
                        activeMode: tempActiveMode,
                        durations: tempDurations,
                      }),
                    );
                    onClose();
                  }}
                  className="bg-[#0C058A] text-white "
                >
                  Enregistrer
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
      <Modal
        isOpen={isFullscreenOpen}
        backdrop="opaque"
        onClose={onOpenFullscreenChange}
        classNames={{
          base: "h-full max-w-full m-0 sm:m-0 md:m-0 lg:m-0 xl:m-0 2xl:m-0",
          wrapper: "p-6",
          body: "max-w-full",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Pomodoro</ModalHeader>
              <ModalBody className="flex items-center justify-center">
                <div className="flex flex-col items-center">
                  <p className="mb-10 cursor-pointer text-2xl font-semibold">
                    {activeMode === "pomodoro"
                      ? "Pomodoro"
                      : activeMode === "shortBreak"
                        ? "Short Break"
                        : "Long Break"}
                  </p>
                  <CircularProgressbar
                    value={(timeLeft / durations[activeMode]) * 100}
                    className="mb-10"
                    text={formatTime(timeLeft)}
                    styles={buildStyles({
                      textSize: "16px",
                      textColor: "#505050",
                      pathColor:
                        // activeMode === "pomodoro"
                        //   ? "#0C058A"
                        //   : activeMode === "shortBreak"
                        //     ? "green"
                        //     : "blue",
                        "#0C058A",
                      trailColor: "#d6d6d6",
                    })}
                  />
                  <div className="flex flex-row items-center justify-center gap-6">
                    <Button
                      className="flex h-12 w-12 min-w-12 items-center justify-center rounded-full border-[1px] border-gray-200 bg-white p-0"
                      style={{ boxShadow: "0 0 20px 0 rgba(0,0,0,0.2)" }}
                      onClick={onClose}
                    >
                      <FullscreenIcon className="h-6 w-6" />
                    </Button>
                    <Button
                      onClick={() => setIsRunning(!isRunning)}
                      id="start-stop-button"
                      className="flex aspect-square h-16 w-16 min-w-16 items-center justify-center rounded-full bg-[#0C058A] p-2"
                      style={{ boxShadow: "0 0 20px 0 rgba(12,5,138,0.8)" }}
                    >
                      {isRunning ? (
                        <PauseIcon className="h-8 w-8" />
                      ) : (
                        <PlayIcon className="ml-[5px] h-8 w-8" />
                      )}
                    </Button>
                    <Button
                      className="flex h-12 w-12 min-w-12 items-center justify-center rounded-full border-[1px] border-gray-200 bg-white p-0"
                      style={{ boxShadow: "0 0 20px 0 rgba(0,0,0,0.2)" }}
                      onClick={onOpenSettings}
                    >
                      <SettingsIcon className="h-6 w-6" />
                    </Button>
                  </div>
                </div>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default Timer;
