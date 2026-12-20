"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect } from "react";
import { useAppState } from "@/contexts/app-state";
import useModal from "@/hooks/use-modal";
import useTimer from "@/hooks/use-timer";
import GearIcon from "@/icons/gear-icon";
import { Settings } from "./_components/settings";
import Timer from "./_components/timer";

export default function Navbar() {
  const { isTyping, setIsTyping, setIsTypingTestVisible } = useAppState();
  const settingsModal = useModal(false);
  const afkTimer = useTimer();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !settingsModal.isOpen) {
        setIsTyping(false);
        settingsModal.openModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [setIsTyping, settingsModal]);

  useEffect(() => {
    if (isTyping) {
      afkTimer.end();
    } else {
      afkTimer.start();
    }
  }, [isTyping, afkTimer.start, afkTimer.end]);

  return (
    <nav
      className={clsx(
        { "opacity-0": isTyping },
        "container mx-auto flex h-16 items-center justify-between px-4 transition-opacity duration-300",
      )}
    >
      <Link
        className="rounded-sm px-2 py-1 text-xl font-bold transition-colors hover:text-primary"
        href="/"
        onClick={() => setIsTypingTestVisible(true)}
      >
        FAEZI TYPE
      </Link>
      <div className="flex items-center gap-2">
        <Timer
          time={afkTimer.time}
          setTime={afkTimer.setTime}
          isRunning={afkTimer.isRunning}
        />
        <button
          type="button"
          className="cursor-pointer rounded-full p-1 transition-colors hover:bg-tertiary-hover"
          onClick={settingsModal.toggleModal}
        >
          <GearIcon className="h-8 w-8 stroke-icon" strokeWidth={4} />
        </button>
      </div>
      <Settings
        isOpen={settingsModal.isOpen}
        onClose={settingsModal.closeModal}
      />
    </nav>
  );
}
