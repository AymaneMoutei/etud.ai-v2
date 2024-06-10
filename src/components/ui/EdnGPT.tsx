import { FullscreenIcon } from "./icons";
import { useRouter } from "next/router";
import { Button } from "@nextui-org/react";
import { Modal, useDisclosure } from "@nextui-org/react";
import React from "react";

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

  return (
    <div className="flex flex-col gap-4 mb-8">
      <p className="text-xl font-medium">Edn GPT</p>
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
        <iframe src="https://www.edngpt.com/" style={iframeStyle}></iframe>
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
