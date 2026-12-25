"use client";
import dayjs from "dayjs";
import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { User, ChevronDown, ChevronUp, LogOutIcon as LogOut } from "lucide-react";
import { handleLogout } from "../pages/Auth";
import { useAppContext } from "../context/Appcontext";






const navItems = [
    { label: "Categories", path: "/Home/Categories" },
    { label: "Locations", path: "/Home/Locations" },
    { label: "Rooms", path: "/Home/Rooms" },
    { label: "Employees", path: "/Home/Employees" },
    { label: "Assets", path: "/Home/Assets" },
];
const uppernavItems = [
    { label: "Home", path: "/Home" },
    { label: "Notification", path: "/Notification" },
    { label: "Tools", path: "/Tools" },
    { label: "Support", path: "/Support" },


];


function calcDepreciation(asset) {
    const annual = (asset.cost - asset.salvage_value) / asset.useful_life;
    const years = dayjs().diff(dayjs(asset.purchase_date), "year");
    const accumulated = Math.min(annual * years, asset.cost - asset.salvage_value);
    const bookValue = asset.cost - accumulated;
    return { annual, accumulated, bookValue };
}
function exportCSV(assets) {
    const headers = [
        "Name,Serial,Cost,Purchase Date,Annual Depreciation,Accumulated,Book Value",
    ];
    const rows = assets.map((a) => {
        const { annual, accumulated, bookValue } = calcDepreciation(a);
        return [
            a.name,
            a.serial_number,
            a.cost,
            new Date(a.purchase_date).toISOString().split("T")[0],
            annual.toFixed(2),
            accumulated.toFixed(2),
            bookValue.toFixed(2),
        ].join(",");
    });
    const blob = new Blob([headers.concat(rows).join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "assets.csv";
    a.click();
}
export default function NavBar() {
    const navigate = useNavigate();
    const location = useLocation();
    
    const [active, setActive] = useState("Assets");
    const [Upperactive, setUpperActive] = useState("Home");
    const [open, setOpen] = useState(null);
    const { assets, setAssets } = useAppContext();

    return (
        <div className="flex flex-col w-full absolute fixed top-0 left-0">
            {/* Top bar */}
            <div className="flex items-center bg-[#1e3a8a] justify-between px-4 py-2">
                {/* Left: Logo */}
                <div className="flex items-center space-x-3">
                    <img src="/logo.png" alt="Logo" className="h-6 w-6" />
                    <div className="h-6 border-l border-gray-300"></div>
                </div>

                {/* Right: Nav + Profile */}
                <div className="flex items-center space-x-6 text-white relative">
                    {/* Nav items */}
                    <div className="flex space-x-4">
                        {uppernavItems.map(({ label, path }) => {
                            const isActive = location.pathname.startsWith(path);
                            

                            return (
                                <button
                                    key={label}
                                    onClick={() =>
                                        label !== "Tools" && path
                                            ? navigate(path, { replace: true })
                                            : null
                                    }
                                    className={`relative px-2 transition-colors ${isActive ? "font-bold" : "text-white"
                                        }`}
                                >
                                    {label === "Tools" ? (
                                        <div className="relative inline-block">
                                            <span
                                                className="inline-flex items-center space-x-1 cursor-pointer"
                                                onClick={() =>
                                                    setOpen(open === "tools" ? null : "tools")
                                                }
                                            >
                                                <span>{label}</span>
                                                {open === "tools" ? <ChevronUp className="h-4 w-4 text-white transition-all transform duration-300 pt-1" /> : <ChevronDown className="h-4 w-4 text-white transition-all transform duration-300 pt-1" />}

                                            </span>

                                            {open === "tools" && (
                                                <div className="absolute left-1/2 -translate-x-1/2 mx-auto mt-2 right-0 transition-all transform duration-300 w-28 bg-white text-center rounded-lg shadow-lg z-50">
                                                    <button
                                                        className="flex items-center justify-center gap-2 w-full py-2 text-gray-700 hover:bg-gray-100 rounded-md"
                                                        onClick={() => exportCSV(assets)}
                                                    >
                                                        <span>Export CSV</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        label
                                    )}

                                    {isActive && (
                                        <motion.div
                                            layoutId="Uppernav-indicator"
                                            className="mx-auto -bottom-2 h-2 bg-white rounded-full w-2 block"
                                            transition={{
                                                type: "spring",
                                                stiffness: 400,
                                                damping: 30,
                                            }}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Profile */}
                    <div onClick={() => setOpen(open === "logout" ? null : "logout")} className="flex items-center border border-white rounded-lg px-2 py-1 space-x-2 cursor-pointer">
                        <User className="h-5 w-5 text-white" />
                        {open === "logout" ? <ChevronUp className="h-4 w-4 text-white transition-all transform duration-300" /> : <ChevronDown className="h-4 w-4 text-white transition-all transform duration-300" />}

                    </div>
                    {open === "logout" && (
                        <div className="absolute mt-2 -right-2 top-8 transition-all transform duration-300 w-20 bg-white text-center rounded-lg shadow-lg px-2 z-50">
                            <button
                                className="flex items-center w-full  py-1 text-gray-700 text-center hover:bg-gray-100 rounded-md"
                                onClick={handleLogout}
                            >
                                <LogOut className="h-4 w-4 text-gray-700 block" />
                                Logout
                            </button>
                        </div>
                    )}


                </div>
            </div>

            {/* Secondary nav */}
            <div className="flex items-center bg-[#1e3a8a] justify-center px-4 py-4 pb-8">
                <div className="flex space-x-4 text-white">
                    {navItems.map(({ label, path }) => {
                        const isActive = location.pathname.startsWith(path);
                        return (
                            <button
                            key={label}
                            onClick={() => { navigate(path, { replace: true }); setActive(label); }}
                            className={`relative px-2 transition-colors ${active === label ? "text-white" : "text-white"
                                }`}
                        >
                            {label}
                            {isActive && (

                                <motion.div
                                    layoutId="nav-indicator"
                                    className="absolute left-0 right-0 -bottom-2 h-1 bg-white rounded-lg w-full block"
                                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                />
                                // 
                            )}
                        </button>
                        );
                    }
                        
                    )}
                </div>
            </div>
        </div>
    );
}
