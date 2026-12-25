import React, { useState, useEffect } from "react";
import * as Lucide from "lucide-react";
import "tailwindcss/tailwind.css";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";
import NavBar from "../components/navbar";
import ParticlesBackground from "../components/particlesbg";
import { Note } from "../components/notificationdropdown";
import { useAppContext } from "../context/Appcontext";
import AssetSidebar from "../components/AssetSidebar";
import { useFilterSearch } from "../hooks/usefiltersearch";
import { FilterSearchBar } from "../components/filter+search";




export default function AssetIndex() {

    const { session } = useAppContext();
    const { id } = useParams();
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);





    const [asset, setAsset] = useState();
    const { categories, fetchCategories } = useAppContext();
    const [assetimgs, setAssetimgs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [activeTab, setActiveTab] = useState("Details");
    const [form, setForm] = useState({
        name: "",
        serial_number: "",
        purchase_date: "",
        cost: "",
        salvage_value: "",
        useful_life: "3",
    });
    const [showNotif, setShowNotif] = useState(false);
    const [notifMessage, setNotifMessage] = useState("");
    const [notifType, setNotifType] = useState("success");
    const [menuopen, setMenuOpen] = useState(false);
    const [deleting, setdeleting] = useState(false);
    const [assignments, setAssignments] = useState()


    const fields = [
        { key: "Asset Img", label: "", value: assetimgs[0] },
        { key: "status", label: "Status", value: asset?.status || "unknown" },
        { key: "purchase_date", label: "Purchase Date", value: new Date(asset?.purchase_date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) },
        { key: "serial_number", label: "Serial Number", value: asset?.serial_number },
        { key: "name", label: "Name", value: asset?.name },
        { key: "category", label: "Category", value: asset?.[0]?.categories?.name },
        { key: "manufacturer", label: "Manufacturer", value: asset?.manufacturer },
        { key: "cost", label: "Cost", value: `${String.fromCharCode(0x20A6)}${asset?.cost}` },
        { key: "created_at", label: "Created At", value: new Date(asset?.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "numeric" }) },
    ];

    const { employees, fetchEmployees } = useAppContext();
    const [selectedEmployee, setSelectedEmployee] = useState();
    const [currentAssignment, setCurrentAssignment] = useState(null);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    //filter+search
    const {
        searchQuery,
        setSearchQuery,
        filterValue,
        setFilterValue,
        filteredItems,
        filterOptions,
    } = useFilterSearch(employees, "employees");
    // console.log(`filtered items:${filteredItems.length}`)
    // console.log(`total employees:${employees.length}`)


    // Fetch asset imgs
    useEffect(() => {
        fetchAsset(id);
        fetchAssetimgs(id);
        fetchAssignments(id);

    }, [session, id]);




    async function fetchAsset(assetId) {
        if (!session) return;
        console.log("Fetching asset ", assetId);
        const { data, error } = await supabase.from("assets").select(`*,categories (id,name)`).eq("id", assetId);
        console.log(data);
        if (error) {
            setNotifMessage(error.message);
            setNotifType("error");
            setShowNotif(true);
        }
        else {
            setAsset(data[0])
            setForm(data[0])

        }
    }

    async function fetchAssetimgs(assetId) {
        if (!session) return;
        const { data, error } = await supabase.from("assets").select(`asset_image_urls`).eq("id", assetId);
        if (!error && data.length > 0) {
            setAssetimgs(data[0].asset_image_urls || []);
        }

    }


    async function fetchAssignments(assetId) {
        if (!session) return;
        const { data, error } = await supabase
            .from("assignments")
            .select(`
                    id,
                    assigned_at,
                    returned_at,
                    employees:assigned_to (first_name, last_name)`)
            .eq("asset_id", assetId)
            .order("assigned_at", { ascending: false });
        if (error) {
            setNotifMessage(error.message);
            setNotifType("error");
            setShowNotif(true);
        } else {
            console.log(data)
            setAssignments(data);
            setCurrentAssignment(data?.find(a => !a.returned_at) || null)
        }
    }


    // Upload image file
    async function uploadImage(files, assetRowId, e) {
        e.preventDefault();

        const filePath = `${assetRowId}/${files[0].name}`;

        const { data, error } = await supabase.storage
            .from("asset-images")
            .upload(filePath, files[0], {
                cacheControl: "3600",
                upsert: true,
            });

        if (error) {
            setNotifMessage(`Error uploading image: ${files[0].name} ${error.message}`);
            setNotifType("error");
            setShowNotif(true);
            return;
        }





        // Get a public URL for the image
        const { data: publicUrlData } = supabase.storage.from("asset-images").getPublicUrl(filePath);
        console.log("Generated public URL:", publicUrlData.publicUrl)
        const publicUrl = publicUrlData.publicUrl;
        const updatedUrls = [publicUrl];


        // 3. Save back to DB
        await supabase
            .from("assets")
            .update({ asset_image_urls: updatedUrls })
            .eq("id", assetRowId);

        setNotifMessage(files.length > 1 ? "✅ Images Uploaded successfully!" : "✅ Image Uploaded successfully!");
        setNotifType("success");
        setShowNotif(true);
        fetchAssetimgs(assetRowId);



    }


    async function deleteImage(assetRowId, imgUrl) {
        try {
            // Derive the file path inside the bucket
            const path = imgUrl.split("/asset-images/")[1]; // e.g. "<assetId>/file.png"

            // 1. Delete from storage
            const { error: storageError } = await supabase.storage
                .from("asset-images")
                .remove([path]);

            if (storageError) throw storageError;

            // 2. Remove from DB column
            const { data: existing, error: fetchError } = await supabase
                .from("assets")
                .select("asset_image_urls")
                .eq("id", assetRowId)
                .single();

            if (fetchError) throw fetchError;

            const updatedUrls = (existing.asset_image_urls || []).filter(
                (url) => url !== imgUrl
            );

            const { error: updateError } = await supabase
                .from("assets")
                .update({ asset_image_urls: updatedUrls })
                .eq("id", assetRowId);

            if (updateError) throw updateError;

            setNotifMessage("🗑️ Image deleted successfully");
            setNotifType("success");
            setShowNotif(true);
            setdeleting(false);

            // Refresh UI
            fetchAssetimgs(assetRowId);
        } catch (err) {
            setNotifMessage(`Error deleting image: ${err.message}`);
            setNotifType("error");
            setShowNotif(true);
        }
    }




    // Handle input change
    function handleChange(e) {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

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
        };
        const { error } = await supabase.from("assets").update([assetData]).eq("id", id);
        if (!error) {
            fetchAsset(id);
            setNotifMessage("✅ Asset updated successfully!");
            setNotifType("success");
            setShowNotif(true);
            setEditing(false);

        } else {
            setNotifMessage(error.message);
            setNotifType("error");
            setShowNotif(true);


        }
    }





    async function handleStatusUpdate(assetId, status) {

        const { error } = await supabase
            .from("assets")
            .update({ status })
            .eq("id", assetId);

        if (error) {
            setNotifMessage(error.message);
            setNotifType("error");
            setShowNotif(true);
        } else {

            setNotifMessage(`Asset ${assetId} updated to ${status}`);
            setNotifType("success");
            setShowNotif(true);
            fetchAsset(assetId);
            // refresh UI if needed
        }
    }

    function openAssignModal() {
        setAssignModalOpen(true);
        setMenuOpen(false);
    }



    async function assignAsset(assetId, employeeId) {
        console.log('clicked');
        fetchAsset(assetId)
        if (!currentAssignment && asset.status !== "retired") {
            console.log('i entered here')
            const { data, error } = await supabase.from("assignments")
                .insert([{ asset_id: assetId, assigned_to: employeeId }]);

            if (error) {
                setNotifMessage(error.message);
                setNotifType("error");
                setShowNotif(true);
            }
            await handleStatusUpdate(assetId, "assigned");
            setNotifMessage(`Asset ${assetId} successfully assigned`);
            setNotifType("success");
            setShowNotif(true);
            setSelectedEmployee(null);
            fetchAsset(assetId);
            fetchAssignments(assetId);
        }
        else {
            setNotifMessage(`Asset ${assetId} cannot be reassigned (already assigned or decommissioned)`);
            setNotifType("error");
            setShowNotif(true);
        }
    }

    async function returnAsset(assignmentId) {
        fetchAsset(id)
        if (currentAssignment) {
            const { error } = await supabase
                .from("assignments")
                .update({ returned_at: new Date().toISOString() })
                .eq("id", assignmentId);

            if (error) {
                setNotifMessage(error.message);
                setNotifType("error");
                setShowNotif(true);
                return;
            }

            await handleStatusUpdate(asset.id, "active");

            fetchAsset(id);
            fetchAssignments(id);
            setNotifMessage(`Asset successfully returned`);
            setNotifType("success");
            setShowNotif(true);

        } else {
            setNotifMessage(`⚠️ No active assignment found for this asset`);
            setNotifType("error");
            setShowNotif(true);
        }
    }

    async function markMaintenance(assignmentId) {
        fetchAsset(id)
        if (!currentAssignment && asset.status !== "retired") {
            await handleStatusUpdate(id, "maintenance");
            setNotifMessage(`Asset marked for maintenance`);
            setNotifType("success");
            setShowNotif(true);
            fetchAsset(id);
            fetchAssignments(id);
        } else {
            setNotifMessage(`Asset is assigned or retired and cannot be marked for maintenance`);
            setNotifType("error");
            setShowNotif(true);
        }
    }

    async function markDecommissioned(assignmentId) {

        fetchAsset(id)
        if (!currentAssignment && asset.status !== "retired") {
            await handleStatusUpdate(id, "retired");
            setNotifMessage(`Asset has been decommissioned`);
            setNotifType("success");
            setShowNotif(true);
            fetchAsset(id);
            fetchAssignments(id);
        } else {
            setNotifMessage(`Asset is assigned or already retired; cannot be decommissioned`);
            setNotifType("error");
            setShowNotif(true);
        }


    }





    // --- UI ---

    return (
        <>
            {asset ?
                (
                    <div className=" w-full flex flex-col items-center justify-center h-screen">
                        <ParticlesBackground />
                        <NavBar />
                        <Note show={showNotif} type={notifType} onClose={() => setShowNotif(false)}>{notifMessage}</Note>
                        <div className="h-full m-24 text-gray w-full relative flex flex-col justify-center items-center">
                            <div className="flex-1 p-4 w-[95%] flex bg-white rounded-t-lg h-full overflow-hidden relative">
                                {/* Asset Form */}
                                <AssetSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
                                <div className="ml-48 flex-1 h-max border-b border-gray-200 flex flex-col justify-center items-start overflow-y-scroll ">
                                    {/* Header */}
                                    <div className="flex flex-row justify-between w-full h-full relative">
                                        <div className="z-50 inline-flex">

                                            <h2 className="text-lg text-blue-500 font-semibold">{asset[0]?.asset_serial_id}</h2>

                                        </div>
                                        <div className="items-center inline-flex  h-full ">
                                            <button onClick={() => navigate("/Home/Assets")}
                                                className="my-auto px-4 py-2 text-blue-500 rounded-lg inline-flex"
                                            >
                                                <Lucide.CircleArrowLeft className="w-8 h-8" />
                                            </button>
                                            {activeTab === "Details" ? (
                                                !editing ? (
                                                    <button
                                                        onClick={() => setEditing(true)}
                                                        className="my-auto mr-2 px-2 text-center border-blue-500 text-gray-500 rounded-lg border border-4"
                                                    >
                                                        Edit
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={handleSave}
                                                        className="my-auto mr-2 px-2 text-center bg-green-500 text-white rounded-lg border border-green-500 border-4"
                                                    >
                                                        Save
                                                    </button>
                                                )
                                            ) : null}
                                            {activeTab === "Attachments" && deleting && (
                                                <button
                                                    onClick={() => deleteImage(id, assetimgs[0])}
                                                    className="bg-white text-red-500 text-xs px-2 py-1 rounded opacity-1 group-hover:opacity-100 transition"
                                                >
                                                    <Lucide.Trash2 />
                                                </button>
                                            )}
                                            <div className="mr-8 flex flex-col items-center">

                                                <button onClick={!menuopen ? () => { setMenuOpen(true); console.log(asset.status) } : () => setMenuOpen(false)}
                                                    className="my-auto px-2  text-center border-blue-500 text-gray-600 rounded-lg inline-flex border border-4"
                                                >
                                                    Actions {menuopen ? <Lucide.ChevronUp className="w-4 h-4 mt-2" /> : <Lucide.ChevronDown className="w-4 h-4 mt-2" />}
                                                </button>
                                                {activeTab === "Details" && menuopen && (
                                                    <div className="absolute top-10  bg-white border border-gray-200 rounded-lg shadow-lg z-50 mx-auto">
                                                        <ul className="py-2">
                                                            <li>
                                                                <button
                                                                    onClick={() => {
                                                                        openAssignModal()
                                                                    }}

                                                                    className="block px-4 py-2 text-sm text-gray-700 bg-green-100 hover:bg-green-200 hover:rounded-lg w-full text-left"
                                                                >
                                                                    Assign Asset
                                                                </button>
                                                            </li>
                                                            <li>
                                                                <button
                                                                    disabled={!currentAssignment}
                                                                    onClick={() => returnAsset(currentAssignment.id)}
                                                                    className={`block px-4 py-2 text-sm w-full text-left 
                                                                    ${currentAssignment
                                                                            ? "text-gray-700 bg-blue-100 hover:bg-blue-200"
                                                                            : "text-gray-400 bg-gray-100 cursor-not-allowed"}
                                                                                    `}
                                                                >
                                                                    Return Asset
                                                                </button>
                                                            </li>
                                                            >
                                                            <li>
                                                                <button
                                                                    onClick={() => { markMaintenance(currentAssignment?.id) }}

                                                                    className="block px-4 py-2 text-sm bg-yellow-100 hover:rounded-lg text-gray-700 hover:bg-yellow-200 w-full text-left"
                                                                >
                                                                    Mark for Maintenance
                                                                </button>
                                                            </li>
                                                            <li>
                                                                <button
                                                                    onClick={() => { markDecommissioned(currentAssignment?.id) }}

                                                                    className="block px-4 py-2 text-sm text-gray-700 bg-red-100 hover:bg-red-200 w-full text-left"
                                                                >
                                                                    Decommission Asset
                                                                </button>
                                                            </li>
                                                        </ul>
                                                    </div>
                                                )}
                                                {assignModalOpen && (
                                                    <div className="fixed inset-0 bg-black/30 flex z-50">
                                                        <div className="w-80 bg-white shadow-lg rounded-r-lg p-4 divide-y divide-gray-200">
                                                            <div className="flex justify-between">
                                                                <h3 className="text-lg font-semibold mb-3 text-blue-300">Assign Asset</h3>
                                                                <button
                                                                    onClick={() => setAssignModalOpen(false)}
                                                                    className="px-3 py-1 text-sm rounded "
                                                                >
                                                                    <Lucide.X className="h-6 w-6 text-red-500" />
                                                                </button>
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




                                                            {filteredItems.length === 0 && (
                                                                <p className="p-4 text-sm text-gray-500">
                                                                    No employees match your search.
                                                                </p>
                                                            )}

                                                            {filteredItems.map((emp) => (
                                                                <div
                                                                    key={emp.id}
                                                                    className="flex items-center gap-3 p-4 hover:bg-gray-50" onClick={() => { setSelectedEmployee(emp); assignAsset(id, emp.id); setAssignModalOpen(false) }}
                                                                >
                                                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-semibold text-blue-700">
                                                                        {emp.first_name.charAt(0)}
                                                                        {emp.last_name.charAt(0)}
                                                                    </div>
                                                                    <div>
                                                                        <p className="font-medium text-gray-900">
                                                                            {emp.first_name} {emp.last_name}
                                                                        </p>
                                                                        <p className="text-xs text-gray-500">{emp.status}</p>
                                                                    </div>
                                                                </div>
                                                            ))}




                                                        </div>
                                                    </div>
                                                )}

                                            </div>
                                        </div>
                                    </div>
                                    {/* Table */}
                                    {activeTab === "Details" && (
                                        <div className="mt-6 overflow-x-auto overflow-y-scroll h-full max-h-full w-full bg-white flex-1 relative">
                                            <p className="text-gray-600">Details content goes here...</p>



                                            <div className="w-full border border-gray-200 text-sm relative px-4 py-4">

                                                <div className="max-h-full text-gray-600 overflow-y-scroll grid grid-cols-2 gap-1">
                                                    {fields.map((f) => {

                                                        return (
                                                            <div key={f.key} className="flex flex-col items-center">
                                                                {f.key === "Asset Img" ? (
                                                                    <img src={f.value} className="rounded-lg my-2 w-32 h-32 object-cover border-2 border-blue-500" />
                                                                ) : (
                                                                    <div className="flex flex-col w-[80%]">
                                                                        <label className="text-sm font-medium text-gray-700 mb-1">
                                                                            {f.label}
                                                                        </label>


                                                                        <input
                                                                            type="text"
                                                                            name={f.key}
                                                                            value={form[f.key] || f.value || ""}
                                                                            onChange={handleChange}
                                                                            readOnly={f.key === "status" ? true : !editing}

                                                                            className={`border rounded-lg px-3 py-2 w-full  
                                                                                ${f.key === "status" && form[f.key]?.toLowerCase() === "active" ? "bg-green-100 text-green-700" : ""}
                                                                                ${f.key === "status" && form[f.key]?.toLowerCase() === "maintenance" ? "bg-yellow-100 text-yellow-700" : ""}
                                                                                ${f.key === "status" && form[f.key]?.toLowerCase() === "assigned" ? "bg-blue-100 text-blue-700" : ""}
                                                                                ${f.key === "status" && form[f.key]?.toLowerCase() === "retired" ? "bg-red-100 text-red-700" : ""}
                                                                                ${f.key !== "status" && editing ? " bg-white border-gray-300" : ""}
                                                                                ${f.key !== "status" && !editing ? "bg-gray-100 text-gray-500" : ""}
                                                                                  `}
                                                                        />

                                                                    </div>
                                                                )}




                                                            </div>
                                                        );
                                                    })}

                                                </div>

                                            </div>
                                        </div>
                                    )}
                                    {activeTab === "Attachments" && (
                                        <div className="flex gap-3 flex-wrap w-full">
                                            {console.log(assetimgs)}
                                            {assetimgs.map((img, idx) => (
                                                <div
                                                    key={idx}
                                                    className="rounded-lg my-2 w-32 h-32 overflow-hidden border-2 border-blue-300 flex items-center justify-center"
                                                    onContextMenu={(e) => { e.preventDefault(); setdeleting(true); }}
                                                >
                                                    <img
                                                        src={img}
                                                        alt={`Asset ${idx}`}
                                                        className="w-full h-full object-cover "
                                                    />

                                                </div>
                                            ))}

                                            {/* Add button */}
                                            {assetimgs.length === 0 && (

                                                <div>
                                                    <input type="file" id="fileUpload" className="hidden"
                                                        onChange={(e) => {
                                                            if (e.target.files.length > 0) {


                                                                uploadImage(Array.from(e.target.files), id, e); // 👈 pass files + asset id
                                                            }
                                                        }}
                                                    />
                                                    <button
                                                        onClick={() => document.getElementById("fileUpload").click()}
                                                        className="w-32 h-32 rounded-lg border-2 border-dashed border-blue-400 bg-blue-100 flex items-center justify-center text-blue-400 hover:bg-blue-200"
                                                    >
                                                        <span className="font-medium inline-flex ">Add <Lucide.CirclePlus /></span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {activeTab === "Assignment History" && (
                                        <div className="h-[600px] w-[50%] overflow-y-auto pr-4 pt-2">

                                            <div className="relative border-l-2 border-gray-300 pl-8 space-y-12 flex flex-col ml-10 w-full">
                                                {console.log(assignments)}
                                                {!assignments?.length && (
                                                    <p className="text-gray-400">There's no assignment history available.</p>
                                                )}

                                                {assignments?.map((a, idx) => (
                                                    <div key={idx} className="relative pb-8 last:pb-0 flex flex-col w-full">
                                                        {/* Timeline dot with pulse effect for active assignments */}
                                                        <div className="absolute -left-[13px] top-0 flex items-center justify-center">
                                                            <span className={`w-6 h-6 rounded-full border-4 border-white shadow-md ${a.returned_at ? 'bg-gray-400' : 'bg-blue-500'
                                                                }`}>
                                                                {!a.returned_at && (
                                                                    <span className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-75"></span>
                                                                )}
                                                            </span>
                                                        </div>

                                                        {/* Connector line from dot to content */}
                                                        <div className="absolute left-0 top-3 h-[2px] w-10 bg-gradient-to-r from-gray-300 to-gray-200"></div>

                                                        {/* Main content card */}
                                                        <div className="ml-12">
                                                            {/* User info header */}
                                                            <div className="flex items-center gap-2 mb-3">
                                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-sm">
                                                                    {a.employees.first_name.charAt(0).toUpperCase()}{a.employees.last_name.charAt(0).toUpperCase()}
                                                                </div>
                                                                <p className="font-semibold text-gray-900">{a.employees.first_name} {a.employees.last_name}</p>
                                                                {!a.returned_at && (
                                                                    <span className="ml-auto px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                                                        Active
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {/* Timeline events card */}
                                                            <div className="bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-lg p-4 shadow-sm">
                                                                <div className="space-y-3">
                                                                    {/* Assigned event */}
                                                                    <div className="flex items-start gap-3">
                                                                        <div className="mt-0.5 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                                                            <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                                                            </svg>
                                                                        </div>
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className="text-sm font-medium text-gray-900">Assigned</p>
                                                                            <p className="text-xs text-gray-500 mt-0.5">
                                                                                {new Date(a.assigned_at).toLocaleDateString('en-US', {
                                                                                    month: 'short',
                                                                                    day: 'numeric',
                                                                                    year: 'numeric',
                                                                                    hour: '2-digit',
                                                                                    minute: '2-digit'
                                                                                })}
                                                                            </p>
                                                                        </div>
                                                                    </div>

                                                                    {/* Connecting line */}
                                                                    <div className="ml-4 w-[2px] h-4 bg-gradient-to-b from-gray-300 to-gray-200"></div>

                                                                    {/* Returned/Current status event */}
                                                                    <div className="flex items-start gap-3">
                                                                        <div className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${a.returned_at
                                                                            ? 'bg-green-100'
                                                                            : 'bg-amber-100'
                                                                            }`}>
                                                                            {a.returned_at ? (
                                                                                <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                                </svg>
                                                                            ) : (
                                                                                <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                                </svg>
                                                                            )}
                                                                        </div>
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className={`text-sm font-medium ${a.returned_at ? 'text-gray-900' : 'text-amber-700'
                                                                                }`}>
                                                                                {a.returned_at ? 'Returned' : 'In Progress'}
                                                                            </p>
                                                                            <p className="text-xs text-gray-500 mt-0.5">
                                                                                {a.returned_at
                                                                                    ? new Date(a.returned_at).toLocaleDateString('en-US', {
                                                                                        month: 'short',
                                                                                        day: 'numeric',
                                                                                        year: 'numeric',
                                                                                        hour: '2-digit',
                                                                                        minute: '2-digit'
                                                                                    })
                                                                                    : 'Currently assigned'}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}


                                </div>


                            </div>




                        </div>

                    </div >

                )
                :
                (
                    <p> Loading...</p>
                )
            }
        </>
    );
}
















