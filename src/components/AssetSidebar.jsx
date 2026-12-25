"use client";
import dayjs from "dayjs";
import { useState } from "react";
import { motion } from "framer-motion";

import * as Lucide from "lucide-react";
import { handleLogout } from "../pages/Auth";
import { useAppContext } from "../context/Appcontext";










export default function AssetSidebar({ activeTab, setActiveTab }) {
   
    const tabs = [
        { label: "Details", icon: <Lucide.Info className="pr-2"/>, path: "" },
        { label: "Attachments", icon: <Lucide.Paperclip className="pr-2"/>, path: "" },
        { label: "Assignment History", icon: <Lucide.ClipboardList className="pr-2"/>, path: "" }
    ];

    return (
        <div className="w-48 border-r border-gray-200 bg-gray-50 top-0 left-0 h-full pt-20 flex flex-col absolute mt-4">
            {tabs.map((tab) => (
                <button
                    key={tab.label}
                    onClick={() => setActiveTab(tab.label)}
                    className={`w-full text-left px-4 py-2 block inline-flex border-y border-gray-200 text-gray-700 relative`}
                >
                    {tab.icon}
                    {tab.label}
                    {activeTab === tab.label && (
                        <motion.div
                            layoutId="Sidebar-indicator"
                            className="left-0 h-full bg-blue-600 w-2 block absolute top-0"
                            transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 30,
                            }}
                        />
                    )}
                </button>
            ))}
        </div>
    );
}

