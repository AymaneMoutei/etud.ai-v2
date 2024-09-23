import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ScrollShadow,
  CheckboxGroup,
  Checkbox,
  Input,
  DatePicker,
  TimeInput,
  Select,
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalContent,
  useDisclosure,
  SelectItem,
  Textarea,
} from "@nextui-org/react";
import { SIDENAV_ITEMS } from "../../constants";
import { SideNavItem } from "../../types";
import { Icon } from "@iconify/react";
import {
  parseDate,
  getLocalTimeZone,
  now,
  parseAbsoluteToLocal,
  Time,
  ZonedDateTime,
} from "@internationalized/date";
import { useDateFormatter } from "@react-aria/i18n";
import { EditIcon } from "./icons";
import { Loading } from "./Loading";
import cuid from "cuid";
import { toast } from "react-hot-toast";
import { api } from "~/utils/api";

interface Task {
  id: string;
  // userId?: string; hashed
  date: number;
  title: string;
  completed: boolean;
}

const LeftSideBar = ({ events, setEvents }) => {
  const { mutate: createEvent, isPending: isCreateEventPending } =
    api.calendar.createEvent.useMutation();
  const [taskToAdd, setTaskToAdd] = useState<string>("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [courseTitle, setCourseTitle] = React.useState("");
  const [courseFromDateTime, setCourseFromDateTime] =
    React.useState<ZonedDateTime>(now(getLocalTimeZone()));
  const [courseToDateTime, setCourseToDateTime] = React.useState<ZonedDateTime>(
    now(getLocalTimeZone()),
  );
  const [courseFrequency, setCourseFrequency] = React.useState<string>("");
  const [courseDescription, setCourseDescription] = React.useState<string>("");
  const [selectedCustomOptions, setSelectedCustomOptions] = React.useState<
    string[]
  >([]);

  const {
    isOpen: isFrequencyOpen,
    onOpen: onOpenFrequency,
    onOpenChange: onOpenFrequencyChange,
  } = useDisclosure();

  const getRecurrenceRules = () => {
    if (courseFrequency !== "personnalisé") return [];
    return selectedCustomOptions.map((option) => {
      const interval = parseInt(option.slice(1), 10); // Extract the number part from Jx
      return `RRULE:FREQ=DAILY;INTERVAL=${interval}`;
    });
  };

  const getRecurrenceRule = (courseFrequency) => {
    switch (courseFrequency) {
      case "quotidien":
        return ["RRULE:FREQ=DAILY"];
      case "hebdomadaire":
        return ["RRULE:FREQ=WEEKLY"];
      case "mensuel":
        return ["RRULE:FREQ=MONTHLY"];
      default:
        return [];
    }
  };

  useEffect(() => {
    const storedTasks = JSON.parse(
      localStorage.getItem("tasks") ?? "[]",
    ) as Task[];
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    ).getTime();

    const storedIncomplete = storedTasks.filter((task) => {
      return !task.completed || task.date >= startOfToday;
    });

    localStorage.setItem("tasks", JSON.stringify(storedIncomplete));
    setTasks(storedIncomplete);
    setCompleted(
      storedIncomplete.filter((task) => task.completed).map((task) => task.id),
    );
  }, []);

  useEffect(() => {
    // Check every minute to remove completed tasks at the end of the day
    const checkInterval = setInterval(() => {
      const now = new Date();
      if (now.getHours() === 23 && now.getMinutes() === 59) {
        const incompleteTasks = tasks.filter((task) => !task.completed);
        setTasks(incompleteTasks);
        localStorage.setItem("tasks", JSON.stringify(incompleteTasks));
      }
    }, 60000);

    return () => clearInterval(checkInterval);
  }, [tasks]);

  const addTask = (title: string) => {
    const newTask: Task = {
      id: cuid(),
      date: Date.now(),
      title,
      completed: false,
    };
    setTasks([...tasks, newTask]);
    localStorage.setItem("tasks", JSON.stringify([...tasks, newTask]));
  };

  const handleCheckboxChange = (value: string[]) => {
    setCompleted(value);
    const updatedTasks = tasks.map((task) => ({
      ...task,
      completed: value.includes(task.id),
    }));
    setTasks(updatedTasks);
    localStorage.setItem("tasks", JSON.stringify(updatedTasks));
  };

  return (
    <div className="hidden min-w-[280px] max-w-[320px] flex-1 border-l border-r border-zinc-200 bg-white md:flex md:w-60">
      <div className="flex w-full flex-col p-6 pb-0">
        <Link
          href="/"
          className="mb-8 flex w-full flex-row items-center justify-center space-x-3 md:justify-start"
        >
          <span className="hidden text-2xl font-bold text-gray-700 md:flex">
            Etud.ai
          </span>
        </Link>
        <div className="no-scrollbar flex w-full flex-col overflow-y-scroll scroll-smooth pb-6">
          <p className="mb-4 text-sm font-medium text-gray-500">À faire</p>
          <div className="mb-2 max-h-[200px]">
            <ScrollShadow className="flex max-h-[200px] w-full flex-col space-y-4 pb-4">
              {tasks.length === 0 ? (
                <div className="flex h-full w-full items-center justify-center">
                  <p className="text-sm text-gray-500">Aucune tâche à faire</p>
                </div>
              ) : (
                <CheckboxGroup
                  value={completed}
                  onChange={(value) => {
                    handleCheckboxChange(value);
                  }}
                >
                  {tasks
                    .sort((a, b) => Number(a.completed) - Number(b.completed))
                    .map((task) => (
                      <Checkbox
                        key={task.id}
                        value={task.id}
                        style={{
                          textDecoration: task.completed
                            ? "line-through"
                            : "none",
                        }}
                      >
                        {task.title}
                      </Checkbox>
                    ))}
                </CheckboxGroup>
              )}
            </ScrollShadow>
          </div>
          <div>
            <Input
              type="text"
              placeholder="Ajouter une tâche"
              className="mb-8"
              value={taskToAdd}
              onChange={(e) => setTaskToAdd(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addTask(taskToAdd);
                  setTaskToAdd("");
                }
              }}
            />
          </div>
          {/* <div className="mb-8 h-[200px]">
            <ScrollShadow className="flex h-[200px] w-full flex-col space-y-4 pb-4">
              {tasks.length === 0 ? (
                <div className="flex h-full w-full items-center justify-center">
                  <p className="text-sm text-gray-500">Aucune tâche à faire</p>
                </div>
              ) : (
                <CheckboxGroup
                  value={tasks
                    .filter((key) => key.completed === true)
                    .map((task) => task.id)}
                  onChange={(value) => {
                    setCompleted(value);
                    setTasks(
                      tasks.map((task) => ({
                        ...task,
                        completed: value.includes(task.id),
                      })),
                    );
                  }}
                >
                  {tasks
                    .sort((a, b) => Number(a.completed) - Number(b.completed))
                    .map((task) => (
                      <Checkbox
                        key={task.id}
                        value={task.id}
                        style={{
                          textDecoration: task.completed
                            ? "line-through"
                            : "none",
                        }}
                      >
                        {task.title}
                      </Checkbox>
                    ))}
                </CheckboxGroup>
              )}
            </ScrollShadow>
          </div> */}
          <p className="mb-4 text-sm font-medium text-gray-500">
            Ajouter un cours
          </p>
          <div className="mb-8 flex w-full flex-col rounded-xl border-[1px] border-gray-100 bg-white px-3 py-4 pb-2 shadow-md">
            <Input
              label="Titre"
              labelPlacement="outside"
              placeholder="Titre du cours"
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              className="mb-6"
              isRequired
              required
            />
            <DatePicker
              isRequired
              className="mb-4"
              labelPlacement="outside"
              size="sm"
              label="From"
              variant="flat"
              hideTimeZone
              showMonthAndYearPickers
              value={courseFromDateTime}
              onChange={(value) => {
                setCourseFromDateTime(value);
              }}
            />
            <DatePicker
              isRequired
              className="mb-4"
              labelPlacement="outside"
              size="sm"
              label="To"
              variant="flat"
              hideTimeZone
              showMonthAndYearPickers
              value={courseToDateTime}
              onChange={(value) => {
                setCourseToDateTime(value);
              }}
            />
            <label htmlFor="course-frequency" className="mb-2 text-xs">
              Fréquence
            </label>
            <div className="flex flex-row gap-2">
              <Select
                id="course-frequency"
                aria-label="Frequency"
                size="sm"
                value={courseFrequency}
                onChange={(e) => {
                  setCourseFrequency(e.target.value);
                }}
                className="mb-4"
              >
                {frequencyOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </Select>
              <Button
                isDisabled={courseFrequency !== "personnalisé"}
                onClick={onOpenFrequency}
                id="course-frequency"
                className="flex aspect-square h-8 w-8 min-w-8 cursor-pointer items-center justify-center rounded-md bg-gray-200 p-0 transition-all duration-150 hover:bg-gray-300"
              >
                <EditIcon />
              </Button>
            </div>
            <Textarea
              placeholder="Ajouter une description"
              value={courseDescription}
              onChange={(e) => setCourseDescription(e.target.value)}
              className="mb-2"
            />
            <Button
              onClick={async () => {
                const baseStartDate = courseFromDateTime.toDate();
                const baseEndDate = courseToDateTime.toDate();

                if (courseFrequency === "personnalisé") {
                  const customIntervals = selectedCustomOptions.map((option) =>
                    parseInt(option.slice(1), 10),
                  );

                  for (const interval of customIntervals) {
                    const startDate = new Date(baseStartDate);
                    startDate.setDate(baseStartDate.getDate() + interval);
                    const endDate = new Date(baseEndDate);
                    endDate.setDate(baseEndDate.getDate() + interval);
                    createEvent(
                      {
                        courseTitle: courseTitle,
                        courseDescription: courseDescription,
                        startDate: startDate,
                        endDate: endDate,
                      },
                      {
                        onSuccess: (data) => {
                          setEvents([...events, data]);
                          toast.success(
                            "Votre cours a été ajouté avec succès!",
                            {
                              duration: 4000,
                              position: "top-right",
                              style: {
                                border: "2px solid #333",
                                color: "#fff",
                                backgroundColor: "#333",
                              },
                            },
                          );
                        },
                        onError: () => {
                          toast.error(
                            "Une erreur s'est produite lors de l'ajout du cours",
                            {
                              duration: 4000,
                              position: "top-right",
                              style: {
                                border: "2px solid #333",
                                color: "#fff",
                                backgroundColor: "#333",
                              },
                            },
                          );
                        },
                      },
                    );
                  }
                } else {
                  createEvent(
                    {
                      courseTitle: courseTitle,
                      courseDescription: courseDescription,
                      startDate: baseStartDate,
                      endDate: baseEndDate,
                      recurrence: getRecurrenceRule(courseFrequency),
                    },
                    {
                      onSuccess: (data) => {
                        setEvents([...events, data]);
                        toast.success("Votre cours a été ajouté avec succès!", {
                          duration: 4000,
                          position: "top-right",
                          style: {
                            border: "2px solid #333",
                            color: "#fff",
                            backgroundColor: "#333",
                          },
                        });
                      },
                      onError: (error) => {
                        console.log("Error", error);
                        toast.error(
                          "Une erreur s'est produite lors de l'ajout du cours",
                          {
                            duration: 4000,
                            position: "top-right",
                            style: {
                              border: "2px solid #333",
                              color: "#fff",
                              backgroundColor: "#333",
                            },
                          },
                        );
                      },
                    },
                  );
                }
              }}
              className="h-8 rounded-md bg-[#0C058A] text-xs text-white"
              isDisabled={
                !courseTitle ||
                !courseFromDateTime ||
                !courseToDateTime ||
                courseTitle.length === 0
              }
            >
              Ajouter
            </Button>
          </div>
          <div className="w-full flex-1"></div>
          <div className="flex h-32 w-full items-center justify-center rounded-md bg-[#0C058A] py-12">
            <p className="text-xl font-semibold text-white">Music widget</p>
          </div>
          <Modal
            isOpen={isFrequencyOpen}
            onClose={onOpenFrequencyChange}
            size="lg"
          >
            <ModalContent>
              {(onClose) => (
                <>
                  <ModalHeader>Fréquence personnalisée</ModalHeader>
                  <ModalBody className="flex items-center justify-center">
                    <CheckboxGroup
                      color="warning"
                      className=""
                      classNames={{
                        wrapper: "grid grid-cols-7 gap-4",
                      }}
                      value={selectedCustomOptions}
                      onValueChange={setSelectedCustomOptions}
                    >
                      {frequencyDays.map((day, index) => (
                        <Checkbox
                          key={index}
                          classNames={{
                            label: "text-base",
                          }}
                          value={day}
                          color="primary"
                        >
                          <p className="">{day}</p>
                        </Checkbox>
                      ))}
                    </CheckboxGroup>
                  </ModalBody>
                  <ModalFooter>
                    <Button
                      onClick={onClose}
                      className="bg-[#0C058A] text-white "
                    >
                      Enregistrer
                    </Button>
                  </ModalFooter>
                </>
              )}
            </ModalContent>
          </Modal>
        </div>
      </div>
    </div>
  );
};

export default LeftSideBar;

// const TASKS = [
//   {
//     id: "1",
//     key: "create-a-new-project",
//     title: "Create a new project",
//     completed: true,
//   },
//   {
//     id: "2",
//     key: "connect-to-github",
//     title: "Connect to GitHub",
//     completed: false,
//   },
//   {
//     id: "3",
//     key: "add-team-members",
//     title: "Add team members",
//     completed: false,
//   },
//   {
//     id: "4",
//     key: "create-a-new-task",
//     title: "Create a new task",
//     completed: false,
//   },
//   {
//     id: "5",
//     key: "complete-the-project",
//     title: "Complete the project",
//     completed: false,
//   },
//   {
//     id: "6",
//     key: "create-a-new-project",
//     title: "Create a new project",
//     completed: true,
//   },
//   {
//     id: "7",
//     key: "connect-to-github",
//     title: "Connect to GitHub",
//     completed: false,
//   },
//   {
//     id: "8",
//     key: "add-team-members",
//     title: "Add team members",
//     completed: false,
//   },
//   {
//     id: "9",
//     key: "create-a-new-task",
//     title: "Create a new task",
//     completed: false,
//   },
//   {
//     id: "10",
//     key: "complete-the-project",
//     title: "Complete the project",
//     completed: false,
//   },
// ];

const frequencyOptions = [
  {
    label: "Quotidien",
    value: "quotidien",
  },
  {
    label: "Hebdomadaire",
    value: "hebdomadaire",
  },
  {
    label: "Mensuel",
    value: "mensuel",
  },
  {
    label: "Personnalisé",
    value: "personnalisé",
  },
];

// const frequencyDays = [
//   { text: "J1", value: 1 },
//   { text: "J2", value: 2 },
//   { text: "J3", value: 3 },
//   { text: "J4", value: 4 },
//   { text: "J5", value: 5 },
//   { text: "J6", value: 6 },
//   { text: "J7", value: 7 },
//   { text: "J8", value: 8 },
//   { text: "J9", value: 9 },
//   { text: "J10", value: 10 },
//   { text: "J11", value: 11 },
//   { text: "J12", value: 12 },
//   { text: "J13", value: 13 },
//   { text: "J14", value: 14 },
//   { text: "J15", value: 15 },
//   { text: "J16", value: 16 },
//   { text: "J17", value: 17 },
//   { text: "J18", value: 18 },
//   { text: "J19", value: 19 },
//   { text: "J20", value: 20 },
//   { text: "J21", value: 21 },
//   { text: "J22", value: 22 },
//   { text: "J23", value: 23 },
//   { text: "J24", value: 24 },
//   { text: "J25", value: 25 },
//   { text: "J26", value: 26 },
//   { text: "J27", value: 27 },
//   { text: "J28", value: 28 },
//   { text: "J29", value: 29 },
//   { text: "J30", value: 30 },
//   { text: "J45", value: 45 },
//   { text: "J60", value: 60 },
//   { text: "J90", value: 90 },
//   { text: "J120", value: 120 },
// ];
const frequencyDays = [
  "J0",
  "J1",
  "J2",
  "J3",
  "J4",
  "J5",
  "J6",
  "J7",
  "J8",
  "J9",
  "J10",
  "J11",
  "J12",
  "J13",
  "J14",
  "J15",
  "J16",
  "J17",
  "J18",
  "J19",
  "J20",
  "J21",
  "J22",
  "J23",
  "J24",
  "J25",
  "J26",
  "J27",
  "J28",
  "J29",
  "J30",
  "J45",
  "J60",
  "J90",
  "J120",
];
