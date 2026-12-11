"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect } from "react";
import { useAppState } from "@/contexts/app-state";
import useModal from "@/hooks/use-modal";
import GearIcon from "@/icons/gear-icon";
import { Settings } from "./_components/settings";

export default function Navbar() {
  const { isTyping, setIsTyping, setIsTypingTestVisible } = useAppState();
  const settingsModal = useModal(false);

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

  return (
    <nav
      className={clsx(
        { "opacity-0": isTyping },
        "container mx-auto flex h-16 items-center justify-between px-4 transition-opacity duration-300",
      )}
    >
      <Link
        className="text-xl font-bold"
        href="/"
        onClick={() => setIsTypingTestVisible(true)}
      >
        FAEZI TYPE
      </Link>
      <div className="flex">
        <button
          type="button"
          className="cursor-pointer rounded p-2"
          onClick={settingsModal.toggleModal}
        >
          <GearIcon className="h-6 w-6" />
        </button>
      </div>
      <Settings
        isOpen={settingsModal.isOpen}
        onClose={settingsModal.closeModal}
      />
    </nav>
  );
}
