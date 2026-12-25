import { useState, useMemo } from "react";

export function useFilterSearch(items, tablename) {

    const [categories, setCategories] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterValue, setFilterValue] = useState("all");


    const baseFilters = {
        all: { label: "All", fn: () => true },
        recent: {
            label: "Recent (Last 7-30 days)",
            fn: (item) => {
                if (!item.created_at) return true;
                const createdAt = new Date(item.created_at);
                const now = new Date();
                const diff = now - createdAt;
                return diff >= 7 * 24 * 60 * 60 * 1000 && diff <= 30 * 24 * 60 * 60 * 1000;
            },
        },
        today: {
            label: "Today",
            fn: (item) => {
                if (!item.created_at) return false;
                const createdAt = new Date(item.created_at);
                const now = new Date();
                return createdAt.toDateString() === now.toDateString();
            },
        },
        active: {
            label: "Active",
            fn: (item) => item.status === "active",
        },
    };


    const contextFilters = {};

    // If items look like "assets"
    if (items.length > 0 && tablename === "assets") {
        contextFilters.assigned = {
            label: "Assigned",
            fn: (item) => item.status === "assigned",
        };
        contextFilters.retired = {
            label: "Retired",
            fn: (item) => item.status === "retired",
        };
        contextFilters.maintenance = {
            label: "Maintenance",
            fn: (item) => item.status === "maintenance",
        };
        contextFilters.Category = {
            label: "Category"

        };
        if (categories.includes(filterValue)) {
            contextFilters.category = {
                label: `Category: ${filterValue}`,
                fn: (item) => item.category === filterValue,
            };
        }

    }

    // Combine filters
    const filters = { ...baseFilters, ...contextFilters };

    // Build options dynamically for dropdown
    const filterOptions = Object.entries(filters).map(([value, { label }]) => ({
        value,
        label,
    }));

    // Apply search + filter
    // console.log("Items:", items);
    // console.log("SearchQuery:", searchQuery);


    function deepSearch(value, query) {
        if (value == null) return false;

        if (typeof value === "string" || typeof value === "number") {
            return String(value).toLowerCase().includes(query.toLowerCase());
        }

        if (typeof value === "object") {
            // Search inside object values recursively
            return Object.values(value).some((nested) => deepSearch(nested, query));
        }

        return false;
    }
    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            // Search check across all visible fields
            const matchesSearch =
                searchQuery.trim() === "" ||
                Object.values(item).some((val) =>
                    deepSearch(val, searchQuery));


            if (!matchesSearch) return false;

            // Filter check
            const filterFn = filters[filterValue]?.fn || filters.all.fn;
            return filterFn(item);
        });

    }, [items, searchQuery, filterValue]);


    return {
        searchQuery,
        setSearchQuery,
        filterValue,
        setFilterValue,
        filteredItems,
        filterOptions, // 👉 for rendering <select>
    };
}
