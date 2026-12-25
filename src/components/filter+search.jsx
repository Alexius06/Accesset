import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import * as Lucide from "lucide-react";

export function FilterSearchBar({ filterValue, setFilterValue, searchQuery, setSearchQuery, filterOptions, showFilter = true, categories = [] }) {

    const [target, setTarget] = useState(null);
    const [categoryOpen, setCategoryOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState("");
    useEffect(() => {
        setTarget(document.getElementById("filter-search-bar"));
    }, []);

    if (!target) return null;
    return createPortal(
        <div className="flex flex-row bg-gray-100 px-4 py-1 rounded-lg mt-4">
            {/* Filter Dropdown */}
            {showFilter && <div className="mx-4">
                <select className="px-4 py-2 text-sm border text-gray-600 bg-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" value={filterValue} onChange={(e) => setFilterValue(e.target.value)}>
                    {filterOptions.map((option) => (
                        <option key={option.value} value={option.value} className="text-sm">
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>}
            {/* 🔹 Extra dropdown when "Category" is chosen */}
            {filterValue === "category" && (
                <select
                    className="ml-2 px-4 py-2 text-sm border bg-white rounded-lg"
                    onChange={(e) => setFilterValue(e.target.value)} // replace "category" with actual category
                >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>
            )}

            {/* Search Bar */}
            <div className="relative w-full max-w-sm">
                <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm text-gray-600 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                />
                <button
                    type="button"
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                    <Lucide.Search className="h-4 w-4" />
                </button>
            </div>
        </div>, target
    );
}