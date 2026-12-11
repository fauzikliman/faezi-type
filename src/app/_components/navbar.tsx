"use client";

import Link from "next/link";
import { useEffect } from "react";
import useModal from "@/hooks/use-modal";
import GearIcon from "@/icons/gear-icon";
import { Settings } from "./_components/settings";

export default function Navbar() {
  const settingsModal = useModal(false);
  const navItems = [
    { name: "Home", href: "/" },
    { name: "About", href: "/" },
  ];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !settingsModal.isOpen) {
        settingsModal.openModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [settingsModal]);

  return (
    <nav className="container mx-auto flex h-16 items-center justify-between px-4">
      <div className="text-xl font-bold">FAEZI TYPE</div>
      <div className="flex">
        {navItems.map((item) => (
          <Link
            href={item.href}
            className="hover-bg-blue700 rounded px-2 py-2 transition duration-200"
            key={item.name}
          >
            {item.name}
          </Link>
        ))}
        <button
          type="button"
          className="focus:outline-none"
          onClick={settingsModal.toggleModal}
        >
          <GearIcon className="h-6 w-6 cursor-pointer" />
        </button>
      </div>
      <Settings
        isOpen={settingsModal.isOpen}
        onClose={settingsModal.closeModal}
      />
    </nav>
  );
}
