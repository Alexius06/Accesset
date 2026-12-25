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

// Export CSV


// utils/exportCSV.js


// Depreciation calculation
function calcDepreciation(asset) {
    const annual = (asset.cost - asset.salvage_value) / asset.useful_life;
    const years = dayjs().diff(dayjs(asset.purchase_date), "year");
    const accumulated = Math.min(annual * years, asset.cost - asset.salvage_value);
    const bookValue = asset.cost - accumulated;
    return { annual, accumulated, bookValue };
}

export default function Dashboard() {

    const { session } = useAppContext();
    const { categories, fetchCategories } = useAppContext();
    const { assets, fetchAssets } = useAppContext();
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
    const navigate = useNavigate();

    //filter+search
    const {
        searchQuery,
        setSearchQuery,
        filterValue,
        setFilterValue,
        filteredItems,
        filterOptions,
    } = useFilterSearch(assets, "assets");
    console.log(`filtered items:${filteredItems.length}`)












    //contextmenu
    console.log(`assets in dashboard: ${assets.length}`);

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
    } = useSelectableList("assets", fetchAssets, filteredItems);

    // Fetch assets

    const deleteAssets = useSupabaseDelete();  // get the async fn
    const selectAllRef = useRef(null);


    useEffect(() => {
        if (session)
            console.log(`session:${session.user.id}, assets:${JSON.stringify(assets)}, categories:${JSON.stringify(categories)}`);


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

    // Handle asset save
    async function handleSave(e) {
        e.preventDefault();
        const assetData = {
            name: form.name.trim(),
            serial_number: form.serial_number.trim(),
            purchase_date: form.purchase_date
                ? new Date(form.purchase_date).toISOString().split("T")[0]
                : null,
            category_id: form.category_id || null,
            manufacturer: form.manufacturer ? form.manufacturer.trim() : null,
            cost: form.cost ? parseFloat(form.cost) : null,
            salvage_value: form.salvage_value ? parseFloat(form.salvage_value) : null,
            useful_life: form.useful_life ? parseInt(form.useful_life) : null,
            asset_image_urls: [],
        };
        const { error } = await supabase.from("assets").insert([assetData]);
        if (!error) {
            setForm({
                name: "",
                serial_number: "",
                purchase_date: "",
                category_id: "",
                manufacturer: "",
                cost: "",
                salvage_value: "",
                useful_life: "3",
            });
            setIsModalOpen(false);
            fetchAssets();
            setNotifMessage("✅ Asset added successfully!");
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
                            <h2 className="text-lg text-gray-600 font-semibold">Assets</h2>
                            <p className="mt-2 text-sm text-gray-600">
                                Overview of your account activity and statistics.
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
                        categories={categories}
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
                            <thead className="bg-gray-100 sticky top-0">
                                <tr>
                                    {selectionMode && (
                                        <td>  <input type="hidden" readOnly className="mx-1 mr-1" /></td>
                                    )}
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Date</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Serial No</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Name</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Category</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Manufacturer</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Status</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Cost</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Purchase Date</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Annual Dep.</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Accumulated</th>
                                    <th className="border border-x-0 border-gray-200 px-4 py-2 text-left text-gray-600">Value Factor</th>

                                </tr>
                            </thead>
                            <tbody className="max-h-full text-gray-600 overflow-y-scroll">
                                {filteredItems.map((a) => {
                                    const { annual, accumulated, bookValue } = calcDepreciation(a);
                                    return (
                                        <tr key={a.id} onContextMenu={(e) => { openMenu(a.id, e); startSelection(a.id) }} onClick={() => navigate(`/Home/Assets/${a.id}`)} className={`p-2 border-b  hover:bg-gray-100 ${selectedIds.includes(a.id) ? "bg-gray-200" : ""}`}>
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
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">{new Date(a.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "numeric" })}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">{a.serial_number}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">{a.name}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">{a.categories?.name}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">{a.manufacturer}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">{a.status === "active" ? <span className="text-green-600">{a.status}</span> : <span className="text-red-600">{a.status}</span>}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">${a.cost}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">{new Date(a.purchase_date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">${annual.toFixed(2)}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">${accumulated.toFixed(2)}</td>
                                            <td className="border border-x-0 border-gray-200 px-4 py-2">${bookValue.toFixed(2)}</td>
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
                            <h3 className="text-lg text-gray-600 font-semibold mb-4">Add Asset</h3>
                            <form onSubmit={handleSave} className="block">
                                <input
                                    type="text"
                                    placeholder="Asset Name"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="Serial Number"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.serial_number}
                                    onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
                                />
                                <input
                                    type="date"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.purchase_date}
                                    onChange={(e) => setForm({ ...form, purchase_date: e.target.value })}
                                />
                                <select
                                    className="select select-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.category_id}
                                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                                >
                                    <option value="">Select Category</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>

                                <input
                                    type="text"
                                    placeholder="Manufacturer"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.manufacturer}
                                    onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                                />

                                <input
                                    type="number"
                                    placeholder="Cost"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.cost}
                                    onChange={(e) => setForm({ ...form, cost: e.target.value })}
                                />
                                <input
                                    type="number"
                                    placeholder="Salvage Value"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.salvage_value}
                                    onChange={(e) => setForm({ ...form, salvage_value: e.target.value })}
                                />

                                <input
                                    type="number"
                                    placeholder="Useful Life (years)"
                                    className="input input-bordered w-full mb-3 bg-white border border-gray-300 text-gray-600"
                                    value={form.useful_life}
                                    onChange={(e) => setForm({ ...form, useful_life: e.target.value })}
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




            {/* Asset Table */}
            {loading ? (
                <div>Loading assets...</div>
            ) : (
                <div>
                    <button className="btn btn-outline mb-3" onClick={exportCSV}>
                        Export CSV
                    </button>
                    <div className="overflow-x-auto">
                        <table className="table table-zebra w-full">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Serial</th>
                                    <th>Cost</th>
                                    <th>Purchase Date</th>
                                    <th>Annual Dep.</th>
                                    <th>Accumulated</th>
                                    <th>Book Value</th>
                                </tr>
                            </thead>
                            <tbody>

                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>

    )
}















