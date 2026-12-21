import React from "react";
import { GraduationCap } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-2 font-semibold text-gray-800 dark:text-gray-200">
          <GraduationCap size={22} />
          <span>VITEEE Rank Counselling</span>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400">
          © {new Date().getFullYear()} VITEEE Rank Counselling Engine.
          For guidance and reference only.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
