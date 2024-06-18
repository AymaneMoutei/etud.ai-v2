import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDENAV_ITEMS } from "../../constants";
import { SideNavItem } from "../../types";
import { Icon } from "@iconify/react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import Pfp from "../../../public/assets/pfp.png";
import { signOut } from "next-auth/react";
import Timer from "../timer/Timer";
import { useTimer } from "../timer/TimerContext";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
  Select,
  SelectItem,
  Tab,
  Tabs,
  Button,
} from "@nextui-org/react";
import { api } from "~/utils/api";
import { toast } from "react-hot-toast";

ChartJS.register(ArcElement, Tooltip, Legend);

const STATUS_OPTIONS = [
  { value: "qcm", label: "QCM" },
  { value: "pause", label: "Pause" },
  { value: "conference", label: "Conference" },
];

const period_options = [
  { value: "today", label: "Aujourd'hui" },
  { value: "week", label: "Cette semaine" },
  { value: "month", label: "Ce mois" },
];

const RightSideBar = ({
  user,
}: {
  user: {
    name?: string | null | undefined;
    email?: string | null | undefined;
    image?: string | null | undefined;
  } & {
    id: string;
    stripeCustomerId: string;
    isActive: boolean;
    subscriptionID: string;
    status: string;
    newUser: boolean;
    trialEnd: Date;
    studiedTime: {
      date: Date;
      time: number;
    }[];
  };
}) => {
  const [isCancelling, setIsCancelling] = useState(false);
  const {
    isOpen: isCancelOpen,
    onOpen: onOpenCancel,
    onOpenChange: onOpenCancelChange,
  } = useDisclosure();
  const { activeMode } = useTimer();
  const [studiedTime, setStudiedTime] = useState(
    JSON.parse(JSON.stringify(user.studiedTime)) as {
      date: Date;
      time: number;
    }[],
  );
  const [selectedPeriod, setSelectedPeriod] = React.useState<string>("today");
  const [periodStudiedTime, setPeriodStudiedTime] = React.useState<{
    hours: number;
    minutes: number;
    seconds: number;
  }>();

  React.useEffect(() => {
    if (selectedPeriod === "today") {
      let hours = 0;
      let minutes = 0;
      let seconds = 0;
      const today = studiedTime.find(
        (time) =>
          new Date(time.date).toDateString() === new Date().toDateString(),
      );
      hours += Math.floor(today?.time / 3600);
      minutes += Math.floor((today?.time % 3600) / 60);
      seconds += (today?.time % 3600) % 60;
      setPeriodStudiedTime({
        hours: hours || 0,
        minutes: minutes || 0,
        seconds: seconds || 0,
      });
    } else if (selectedPeriod === "week") {
      let hours = 0;
      let minutes = 0;
      let seconds = 0;
      studiedTime.forEach((time) => {
        if (
          new Date(time.date) >=
          new Date(new Date().setDate(new Date().getDate() - 7))
        ) {
          hours += Math.floor(time.time / 3600);
          minutes += Math.floor((time.time % 3600) / 60);
          seconds += (time.time % 3600) % 60;
        }
      });
      setPeriodStudiedTime({
        hours: hours || 0,
        minutes: minutes || 0,
        seconds: seconds || 0,
      });
    } else if (selectedPeriod === "month") {
      let hours = 0;
      let minutes = 0;
      let seconds = 0;
      studiedTime.forEach((time) => {
        if (
          new Date(time.date) >=
          new Date(new Date().setDate(new Date().getDate() - 30))
        ) {
          hours += Math.floor(time.time / 3600);
          minutes += Math.floor((time.time % 3600) / 60);
          seconds += (time.time % 3600) % 60;
        }
      });
      setPeriodStudiedTime({
        hours: hours || 0,
        minutes: minutes || 0,
        seconds: seconds || 0,
      });
    } else {
      setPeriodStudiedTime({
        hours: 0,
        minutes: 0,
        seconds: 0,
      });
    }
  }, [studiedTime, selectedPeriod]);

  React.useEffect(() => {
    console.log("Selected period: ", selectedPeriod);
  }, [selectedPeriod]);
  return (
    <div className="hidden h-screen min-w-[280px] max-w-[320px] flex-1 border-l border-r border-zinc-200 bg-white md:flex md:w-60">
      <div className="flex h-full w-full flex-col space-y-6">
        <div className="mb-10 flex flex-row items-center justify-end gap-3 p-6 pb-0">
          <div className="flex flex-col items-end">
            <p className="text-xl font-semibold">{user?.name}</p>
            <button
              className="cursor-pointer text-sm font-medium text-gray-500"
              onClick={() => {
                void signOut();
              }}
            >
              Se déconnecter
            </button>
          </div>
          <div>
            <Image
              className="rounded-full"
              src={user?.image ?? Pfp}
              width={40}
              height={40}
              alt="profile picture"
            />
          </div>
        </div>
        <div className="flex h-full flex-col items-center justify-center pb-4">
          <p className="mb-2 cursor-pointer text-base font-semibold">
            {activeMode === "pomodoro"
              ? "Pomodoro"
              : activeMode === "shortBreak"
                ? "Short Break"
                : "Long Break"}
          </p>
          <Timer studiedTime={studiedTime} setStudiedTime={setStudiedTime} />
          <p className="mb-6 cursor-pointer text-base font-semibold">Résumé</p>
          <div className="mb-4 w-full px-6">
            <Select
              className="mb-6 w-full"
              aria-label="Peropd"
              disallowEmptySelection
              defaultSelectedKeys={[selectedPeriod]}
              value={selectedPeriod}
              onChange={(e) => {
                console.log(e.target.value);
                setSelectedPeriod(e.target.value);
              }}
            >
              {period_options.map((option) => {
                return (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    title={option.label}
                  />
                );
              })}
            </Select>
          </div>
          <p className="text-3xl font-semibold text-gray-800">
            {periodStudiedTime?.hours}h {periodStudiedTime?.minutes}m{" "}
            {periodStudiedTime?.seconds}s
          </p>
          <div className="flex-1"></div>
          {/* <div className="mb-10 flex w-full flex-1 items-center justify-center">
            <Pie
              data={{
                labels: ["Étude", "Pause"],
                datasets: [
                  {
                    data: [60, 40],
                    backgroundColor: ["#0C058A", "#DADCFF"],
                    borderWidth: 0,
                  },
                ],
              }}
              options={{
                rotation: 29 * Math.PI,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: true,
                    position: "bottom",
                  },
                },
              }}
            />
          </div> */}

          {user.status === "trial" ? (
            user.trialEnd && (
              <div className="w-full px-6">
                <div className="mb-2 w-full rounded-lg bg-blue-800 px-5 py-2.5 text-center text-sm font-medium text-white shadow-lg shadow-blue-500/50 hover:cursor-pointer focus:outline-none focus:ring-4 focus:ring-blue-300 dark:shadow-lg dark:shadow-blue-800/80 dark:focus:ring-blue-800">
                  {Math.floor(
                    new Date(user.trialEnd).getDate() - new Date().getDate(),
                  )}{" "}
                  {Math.floor(
                    new Date(user.trialEnd).getDate() - new Date().getDate(),
                  ) > 1
                    ? "jours"
                    : "jour"}{" "}
                  {"d'essai"} restant
                  {Math.floor(
                    new Date(user.trialEnd).getDate() - new Date().getDate(),
                  ) > 1 && "s"}
                </div>
              </div>
            )
          ) : user.status === "retrying" ? (
            <div className="w-full px-6">
              <div className="mb-2 w-full rounded-lg bg-blue-800 px-5 py-2.5 text-center text-sm font-medium text-white shadow-lg shadow-blue-500/50 hover:cursor-pointer focus:outline-none focus:ring-4 focus:ring-blue-300 dark:shadow-lg dark:shadow-blue-800/80 dark:focus:ring-blue-800">
                En attente de paiement
              </div>
            </div>
          ) : (
            <div className="w-full px-6">
              <div className="mb-4 w-full rounded-lg bg-blue-800 px-5 py-2.5 text-center text-sm font-medium text-white shadow-lg shadow-blue-500/50 hover:cursor-pointer focus:outline-none focus:ring-4 focus:ring-blue-300 dark:shadow-lg dark:shadow-blue-800/80 dark:focus:ring-blue-800">
                Abonnement actif
              </div>
              <p
                className="mb-2 cursor-pointer text-center text-sm text-gray-500 underline underline-offset-2"
                onClick={onOpenCancel}
              >
                Annuler {"l'abonnement"}
              </p>
            </div>
          )}
        </div>
      </div>
      <Modal
        isOpen={isCancelOpen}
        backdrop="opaque"
        onClose={onOpenCancelChange}
        classNames={
          {
            // base: "h-full max-w-full m-0 sm:m-0 md:m-0 lg:m-0 xl:m-0 2xl:m-0",
            // wrapper: "p-6",
            // body: "max-w-full",
          }
        }
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Annuler {"l'abonnement"}</ModalHeader>
              <ModalBody className="flex items-center justify-center">
                <div className="flex flex-col items-center">
                  <strong>
                    Vous êtes sur le point {"d'annuler"} votre abonnement.
                    Êtes-vous sûr de vouloir continuer ?
                  </strong>
                  <br />
                  <span className="text-gray-600">
                    Vous pouvez toujours profiter de votre abonnement{" "}
                    {"jusqu'à"} la fin de la période de facturation actuelle
                  </span>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button className="bg-gray-100 text-black" onClick={onClose}>
                  Annuler
                </Button>
                <Button
                  className="bg-red-500 text-white"
                  isLoading={isCancelling}
                  onClick={async () => {
                    try {
                      setIsCancelling(true);
                      await fetch("/api/stripe/cancel-subscription", {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                        },
                      });
                      toast.success(
                        "Votre abonnement a été annulé avec succès.",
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
                      setIsCancelling(false);
                      onOpenCancelChange();
                    } catch (error) {
                      setIsCancelling(false);
                      toast.error(
                        "Une erreur s'est produite lors de l'annulation de votre abonnement",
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
                      console.error(error);
                    }
                  }}
                >
                  Confirmer
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default RightSideBar;
