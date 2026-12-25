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







export default function Employees() {

    const { session } = useAppContext();

    const { employees, fetchEmployees } = useAppContext();
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        name: "",
        serial_number: "",
        purchase_date: "",
        cost: "",
        salvage_value: "",
        useful_life: "3",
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
    } = useFilterSearch(employees, "employees");
    console.log(`filtered items:${filteredItems.length}`)












    //contextmenu
    console.log(`employees in dashboard: ${employees.length}`);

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
    } = useSelectableList("employees", fetchEmployees, filteredItems);

    // Fetch employees

    const deleteAssets = useSupabaseDelete();  // get the async fn
    const selectAllRef = useRef(null);


    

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

    // Handle asset save
    async function handleSave(e) {
        e.preventDefault();
        const employeeData = {
            first_name: form.first_name?.trim() || null,
            last_name: form.last_name?.trim() || null,
            email: form.email?.trim() || null,
            phone: form.phone?.trim() || null,
            job_title: form.job_title?.trim() || null,
            role: form.role?.trim() || "employee", // default 'employee'
            hire_date: form.hire_date
                ? new Date(form.hire_date).toISOString().split("T")[0]
                : null,
            status: form.status?.trim() || "active", // default 'active'
        };

        const { error } = await supabase.from("employees").insert([employeeData]);
        if (!error) {
            setForm({
                first_name:"",
                last_name:"",
                email:"",
                phone:"",
                job_title:"",
                role:"employee",
                hire_date:"",
                status:""                
            });
            fetchEmployees();
            setNotifMessage("✅ Employee registered successfully!");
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
                    {/* Asset Form */}
                    {/* Header */}
                    <div className="flex flex-row justify-between w-full h-full">
                        <div>
                            <h2 className="text-lg text-gray-600 font-semibold">Employees</h2>
                            <p className="mt-2 text-sm text-gray-600">
                                Overview of registered employees in the company.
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
                                        onClick={() => deleteAssets(selectedIds)}
                                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 inline-flex items-center gap-2"
                                    >
                                        <Lucide.Delete className="h-4 w-4" />
                                        Delete Selected
                                    </button>
                                </div>
                            </div>
                        )}

                        <table className="w-full border-collapse border border-gray-200 text-sm overflow-x-auto max-w-full max-h-full">
                            <thead className="bg-white border-y sticky top-0">
                                <tr>
                                    {selectionMode && (
                                        <td>  <input type="hidden" readOnly className="mx-1 mr-1" /></td>
                                    )}
                                    <th className="border-0 border-x border-gray-200 px-4 py-2 text-left text-gray-600">Date</th>
                                    <th className="border-0 border-x border-gray-200 px-4 py-2 text-left text-gray-600">First Name</th>
                                    <th className="border-0 border-x border-gray-200 px-4 py-2 text-left text-gray-600">Last Name</th>
                                    <th className="border-0 border-x border-gray-200 px-4 py-2 text-left text-gray-600">Email</th>
                                    <th className="border-0 border-x border-gray-200 px-4 py-2 text-left text-gray-600">Phone</th>
                                    <th className="border-0 border-x border-gray-200 px-4 py-2 text-left text-gray-600">Job_Title</th>
                                    <th className="border-0 border-x border-gray-200 px-4 py-2 text-left text-gray-600">Role</th>
                                    <th className="border-0 border-x border-gray-200 px-4 py-2 text-left text-gray-600">Hire Date</th>
                                    <th className="border-0 border-x border-gray-200 px-4 py-2 text-left text-gray-600">Status</th>
                                    

                                </tr>
                            </thead>
                            <tbody className="max-h-full text-gray-600 overflow-y-scroll">
                                {filteredItems.map((a) => {

                                    return (
                                        <tr key={a.id} onContextMenu={(e) => { openMenu(a.id, e); startSelection(a.id) }} className={`p-2 border-b  hover:bg-gray-100 ${selectedIds.includes(a.id) ? "bg-gray-200" : ""}`}>
                                            {selectionMode && (
                                                <td>  <input type="checkbox" checked={selectedIds.includes(a.id)}
                                                    onChange={() => startSelection(a.id)} readOnly className=" mr-1 mx-1 appearance-none bg-white w-4 h-4 
                                                    border border-gray-300 
                                                    rounded
                                                    checked:bg-blue-500 
                                                    checked:border-blue-600
                                                    focus:ring-2 focus:ring-blue-500 
                                                    cursor-pointer" /></td>
                                            )}
                                            <td className="border-0 border-y border-gray-200 px-4 py-2">{new Date(a.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "numeric" })}</td>
                                            <td className="border-0 border-y border-gray-200 px-4 py-2">{a.last_name}</td>
                                            <td className="border-0 border-y border-gray-200 px-4 py-2">{a.first_name}</td>
                                            <td className="border-0 border-y border-gray-200 px-4 py-2">{a.email}</td>
                                            <td className="border-0 border-y border-gray-200 px-4 py-2">{a.phone}</td>
                                            <td className="border-0 border-y border-gray-200 px-4 py-2">{a.job_title}</td>
                                            <td className="border-0 border-y border-gray-200 px-4 py-2">{a.role}</td>
                                            <td className="border-0 border-y border-gray-200 px-4 py-2">{new Date(a.hire_date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</td>
                                            <td className="border-0 border-y border-gray-200 px-4 py-2">{a.status === "active" ? <span className="text-green-600 inline-flex"><div className="animate-ping w-2 h-2 rounded-full border-2 border-green-500 bg-green-600 mt-2 mx-1"></div>{a.status}</span> : <span className="text-red-600">{a.status}</span>}</td>
                                            

                                        </tr>
                                    );
                                })}

                            </tbody>
                            <ContextMenu
                                position={menuPos}
                                onSelect={() => toggleSelection(menuTarget)}
                                onDelete={() => deleteAssets(selectedIds)}
                                onClose={() => closeMenu()}
                                selectedCount={selectedIds.length || 1}

                            />
                        </table>
                    </div>
                </div>

                {/* Modal */}
                {isModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
                        <div className="bg-white p-6 rounded-lg w-[28rem]">
                            <h3 className="text-lg text-gray-600 font-semibold mb-4">Add Employee</h3>
                            <form onSubmit={handleSave} className="block">
                                <input
                                    type="text"
                                    placeholder="First Name"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.first_name}
                                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="Last Name"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.last_name}
                                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                                />
                                <input
                                    type="email"
                                    placeholder="Email"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                />
                                <input
                                    type="number"
                                    placeholder="Phone"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="Job Title"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.job_title}
                                    onChange={(e) => setForm({ ...form, job_title: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="Role"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}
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















