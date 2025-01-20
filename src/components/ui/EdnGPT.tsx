import { FullscreenIcon } from "./icons";
import { useRouter } from "next/router";
import { Button } from "@nextui-org/react";
import { Modal, useDisclosure } from "@nextui-org/react";
import React from "react";
import openNewTabIcon from "public/newtab.png"; // Transparent background PNG

export const EdnGPT = () => {
  const router = useRouter();
  const [isFullscreenOpen, setIsFullscreenOpen] = React.useState(false);
  const fullscreenStyle: React.CSSProperties = {
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    borderRadius: "0.5rem",
    width: "90%",
    height: "90%",
    zIndex: 1050,
    boxShadow: "0 0 20px 0 rgba(0,0,0,0.2)",
    border: "2px solid #e5e7eb",
  };

  const iframeStyle: React.CSSProperties = isFullscreenOpen
    ? fullscreenStyle
    : {
        minHeight: "350px",
        maxHeight: "800px",
        width: "100%",
      };

  const handleOpenInNewTab = () => {
    window.open("https://chat.etud.ai/", "_blank");
  };

  return (
    <div className="flex flex-col gap-4 mb-8">
      {/* Section for MedGPT iframe */}
      <div className="flex items-center justify-between w-full">
        <p className="text-xl font-medium">MedGPT</p>
        <Button
          className="ml-2 flex items-center justify-center p-0 w-10 h-10 border-[1px] border-gray-200 rounded-full"
          style={{
            backgroundColor: "transparent",  // Ensure transparent background for button
            boxShadow: "0 0 20px 0 rgba(0,0,0,0.1)",
          }}
          onClick={handleOpenInNewTab}
        >
          <img src={openNewTabIcon.src} alt="Open in new tab" className="h-6 w-6" />
        </Button>
      </div>

      <div className="border-2 rounded-lg overflow-hidden flex items-center justify-center border-gray-200 shadow-md w-full relative">
        <div className="absolute bottom-0 right-0 p-2">
          <Button
            className="bg-white flex items-center justify-center h-7 p-0 w-7 min-w-7 border-[1px] border-gray-200 rounded-full"
            style={{ boxShadow: "0 0 20px 0 rgba(0,0,0,0.2)" }}
            onClick={() => setIsFullscreenOpen(!isFullscreenOpen)}
          >
            <FullscreenIcon className="h-3 w-3" />
          </Button>
        </div>
        {isFullscreenOpen && (
          <div className="fixed top-0 left-0 w-full h-full backdrop-blur-sm z-10"></div>
        )}
        <iframe title="MedGPT" src="https://www.chatbase.co/chatbot-iframe/0P8DeaKqJu9Qqi5eC0KBc" style={iframeStyle}></iframe>
      </div>

      {/* Section for Calendar and Tâches */}
      <div className="flex items-center justify-between w-full mt-8">
        {/* Add a calendar component here */}
        <div className="calendar-component-placeholder"> {/* Placeholder for your calendar component */} </div>
      </div>

      {isFullscreenOpen && (
        <Button
          className="fixed top-4 right-4 z-[2000]"
          onClick={() => setIsFullscreenOpen(!isFullscreenOpen)}
        >
          Close Fullscreen
        </Button>
      )}
    </div>
  );
};
