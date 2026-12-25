import React, { useState, useEffect, createContext, useContext, useRef } from "react";
import dayjs from "dayjs";
import * as Lucide from "lucide-react";
import "tailwindcss/tailwind.css";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { handleLogout } from "./Auth";
import NavBar from "../components/navbar";
import ParticlesBackground from "../components/particlesbg";
import { Note } from "../components/notificationdropdown";
import { useAppContext } from "../context/Appcontext";
import { useSelectableList } from "../hooks/useselectablelist";
import { ContextMenu } from "../components/contextmenu";
import { useFilterSearch } from "../hooks/usefiltersearch";
import { FilterSearchBar } from "../components/filter+search";










export default function Locations() {

    const { session } = useAppContext();

    const { buildings, fetchBuildings } = useAppContext();
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        name: ""
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showNotif, setShowNotif] = useState(false);
    const [notifMessage, setNotifMessage] = useState("");
    const [notifType, setNotifType] = useState("success");

    //filter+search
    const {
        searchQuery,
        setSearchQuery,
        filterValue,
        setFilterValue,
        filteredItems,
        filterOptions,
    } = useFilterSearch(buildings, "buildings");
    console.log(`filtered items:${filteredItems.length}`)












    //contextmenu
    console.log(`buildings in dashboard: ${buildings.length}`);

    const {
        items,
        setItems,
        startSelection,
        selectionMode,
        setSelectionMode,
        selectedIds,
        toggleSelection,
        toggleSelectAll,
        clearSelection,
        menuTarget,
        menuPos,
        openMenu,
        closeMenu,
        useSupabaseDelete
    } = useSelectableList("buildings", fetchBuildings, filteredItems);

    // Fetch buildings

    const OnDelete = useSupabaseDelete();  // get the async fn
    const selectAllRef = useRef(null);


    useEffect(() => {
        if (session)
            console.log(`session:${session.user.id}, buildings:${JSON.stringify(buildings)}`);


    }, [session]);

    useEffect(() => {
        function handleClickOutside() {
            closeMenu();
        }

        if (menuPos) {
            document.addEventListener("click", handleClickOutside);
        }

        return () => {
            document.removeEventListener("click", handleClickOutside);
        };
    }, [menuPos, closeMenu]);

    useEffect(() => {
        if (selectAllRef.current) {
            selectAllRef.current.indeterminate =
                selectedIds.length > 0 && selectedIds.length < items.length;
        }
    }, [selectedIds, items]);

    // Handle building save
    async function handleSave(e) {
        e.preventDefault();
        const buildingData = {
            name: form.name?.trim() || null,
            code: form.code?.trim() || null,
            address: form.address?.trim() || null,
            floors: form.floors ? parseInt(form.floors) : null,
            status: form.status?.trim() || "active", // default to 'active'
            created_by: session?.user?.id || null, // assuming you have session info
        }
        const { error } = await supabase.from("buildings").insert([buildingData]);
        if (!error) {
            setForm({
                name: "",
                code: "",
                address: "",
                floors: "",
                status: "active",

            });
            fetchBuildings();
            setNotifMessage("✅ Building added successfully!");
            setNotifType("success");
            setShowNotif(true);

        } else {
            setNotifMessage(error.message);
            setNotifType("error");
            setShowNotif(true);


        }
    }









    // --- UI ---


    return (
        <div className=" w-full flex flex-col items-center justify-center">
            <ParticlesBackground />
            <NavBar />
            <Note show={showNotif} type={notifType} onClose={() => setShowNotif(false)}>{notifMessage}</Note>
            <div className="h-full m-24 text-gray w-full relative flex flex-col justify-center items-center">
                <div className="flex-1 p-4 w-[95%] bg-white rounded-t-lg">

                    {/* Header */}
                    <div className="flex flex-row justify-between w-full h-full">
                        <div>
                            <h2 className="text-lg text-gray-600 font-semibold">Buildings</h2>
                            <p className="mt-2 text-sm text-gray-600">
                                Overview of the Stuctural Facilities with Registered Assets.
                            </p>
                        </div>
                        <div className="items-center flex flex-col h-full">
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="my-auto px-4 py-2 bg-blue-500 text-white rounded-lg"
                            >
                                Add New
                            </button>
                        </div>
                    </div>

                    {/* Filter + Search */}
                    <div id="filter-search-bar"></div>
                    <FilterSearchBar
                        filterValue={filterValue}
                        setFilterValue={setFilterValue}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        filterOptions={filterOptions}
                        showFilter={false}
                    />

                    {/* Table */}
                    <div className="mt-6 overflow-x-auto overflow-y-scroll h-[50rem] max-h-[50rem] bg-white flex-1">
                        {selectionMode && (
                            <div className="flex items-center justify-between p-2 bg-gray-100 border-b text-gray-600">

                                {/* Select All */}
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={items.length > 0 && selectedIds.length === items.length} // all selected
                                        ref={selectAllRef}
                                        onChange={toggleSelectAll}
                                        className="appearance-none w-4 h-4 
                                                    border border-gray-300 
                                                    rounded 
                                                    bg-white 
                                                    checked:bg-blue-600 
                                                    checked:border-blue-600 
                                                    focus:ring-2 focus:ring-blue-500 
                                                    cursor-pointer"
                                    />
                                    <span>{selectedIds.length} selected</span>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={clearSelection}
                                        className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400 inline-flex items-center gap-2"
                                    >
                                        <Lucide.Ban className="h-4 w-4" />
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => OnDelete(selectedIds)}
                                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 inline-flex items-center gap-2"
                                    >
                                        <Lucide.Delete className="h-4 w-4" />
                                        Delete Selected
                                    </button>
                                </div>
                            </div>
                        )}


                        <div className="w-full table-fixed border-collapse border-0 text-sm overflow-x-auto max-w-full max-h-full">
                            {/* Header */}
                            <div className="bg-white sticky top-0 border-y border-gray-200 relative">
                                <div className="flex w-full">
                                    {selectionMode && (
                                        <div>
                                            <input type="hidden" readOnly className=" mr-5" />
                                        </div>
                                    )}


                                    {/* Date column */}
                                    <div className="flex-1 text-left px-4 py-2 text-gray-600 relative">
                                        Date Added

                                    </div>

                                    {/* Name column */}
                                    <div className="flex-1 text-left px-4 py-2 text-gray-600 w-[15%]">
                                        Name
                                    </div>
                                    <div className="flex-1 text-left px-4 py-2 text-gray-600 w-[15%]">
                                        Location Code
                                    </div>
                                    <div className="flex-1 text-left px-4 py-2 text-gray-600 w-[15%]">
                                        Address
                                    </div>
                                    <div className="flex-1 text-left px-4 py-2 text-gray-600 w-[15%]">
                                        Floors
                                    </div>
                                    <div className="flex-1 text-left px-4 py-2 text-gray-600 w-[15%]">
                                        Status
                                    </div>
                                    
                                </div>
                            </div>

                            {/* Rows */}
                            <div className="max-h-full text-gray-600 overflow-y-auto w-full">
                                {filteredItems.map((a) => (
                                    <div
                                        key={a.id}
                                        onContextMenu={(e) => {
                                            openMenu(a.id, e);
                                            startSelection(a.id);
                                        }}
                                        className={`p-2 border-b flex hover:bg-gray-100 w-full ${selectedIds.includes(a.id) ? "bg-gray-200" : ""}`}
                                    >
                                        {selectionMode && (
                                            <div>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.includes(a.id)}
                                                    onChange={() => startSelection(a.id)}
                                                    readOnly
                                                    className="mr-1 mx-1 appearance-none bg-white w-4 h-4 
                                                    border border-gray-300 rounded
                                                    checked:bg-blue-500 checked:border-blue-600
                                                    focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                                />
                                            </div>
                                        )}

                                        <div className="flex-1 px-4 py-2 text-center border-r border-gray-300 max-w-[15%] hover:overflow-x-scroll">
                                            {new Date(a.created_at).toLocaleDateString("en-US", {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                                hour: "numeric",
                                                minute: "numeric",
                                            })}
                                        </div>

                                        <div className="flex-1 px-4 py-2 text-center border-r max-w-[15%] hover:overflow-x-scroll ">
                                            {a.name}
                                        </div>
                                        <div className="flex-1 px-4 py-2 text-center border-r max-w-[15%] hover:overflow-x-scroll ">
                                            {a.code}
                                        </div>
                                        <div className="flex-1 px-4 py-2 text-center border-r max-w-[15%] hover:overflow-x-scroll ">
                                            {a.address}
                                        </div>
                                        <div className="flex-1 px-4 py-2 text-center border-r max-w-[15%] hover:overflow-x-scroll ">
                                            {a.floors}
                                        </div>
                                        <div className="flex-1 px-4 py-2 text-center border-r max-w-[15%] hover:overflow-x-scroll ">
                                            {a.status}
                                        </div>
                                        

                                    </div>
                                ))}
                            </div>
                        </div>
                        
                    </div>
                </div>

                {/* Modal */}
                {isModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
                        <div className="bg-white p-6 rounded-lg w-[28rem]">
                            <h3 className="text-lg text-gray-600 font-semibold mb-4">Add Asset</h3>
                            <form onSubmit={handleSave} className="block">
                                <input
                                    type="text"
                                    placeholder="Building Name"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="Building Address"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.address}
                                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="Building Code"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.code}
                                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                                />
                                <input
                                    type="number"
                                    placeholder="Number of Floors"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.floors}
                                    onChange={(e) => setForm({ ...form, floors: e.target.value })}
                                />
                                
                                <div className="flex justify-end gap-3 mt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="btn btn-ghost"
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-success">
                                        Save
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>




            
        </div>

    )
}















