import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

export function useSelectableList(tableName, fetchFn, initialItems) {
    const [items, setItems] = useState(initialItems); // The data (rows, categories, etc.)
    const [selectionMode, setSelectionMode] = useState(false); // Whether checkboxes are visible
    const [selectedIds, setSelectedIds] = useState([]); // Which items are checked
    const [menuTarget, setMenuTarget] = useState(null); // The item that triggered context menu
    const [menuPos, setMenuPos] = useState({}); // Cursor position for right-click menu

    useEffect(() => {
        if (initialItems && initialItems.length > 0) {
            setItems(initialItems);
        }
    }, [initialItems]);
    // Toggle an item’s selection on/off
    function toggleSelection(id) {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    }

    // Select/deselect all items
    function toggleSelectAll() {
        console.log(items)
        console.log(items.length)
        console.log(selectedIds.length)
        if (selectedIds.length === items.length) {
            // All are selected → clear selection
            setSelectedIds([]);
        } else {
            // None or some are selected → select all
            setSelectedIds(items.map((i) => i.id));
            console.log("All items selected:", items.map((i) => i.id));
        }
    }


    function startSelection(id) {
        // enter selection mode and select only this one
        setSelectionMode(true);
        toggleSelection(id);
    }


    // Reset everything
    function clearSelection() {
        setSelectedIds([]);
        setSelectionMode(false);
    }

    // Open menu (from right-click or 3-dot)
    const openMenu = (id, e) => {
        e.preventDefault();
        const menuHeight = 150; // adjust based on your menu height
        const menuWidth = 200;

        let x = e.clientX;
        let y = e.clientY;

        if (y + menuHeight > window.innerHeight) {
            y = window.innerHeight - menuHeight;
        }
        if (x + menuWidth > window.innerWidth) {
            x = window.innerWidth - menuWidth;
        }

        setMenuTarget(id);
        setMenuPos({ x, y });
    };


    function closeMenu() {
        setMenuTarget(null);
        setMenuPos({});
    }
    function useSupabaseDelete() {

        return async (ids) => {
            console.log("Deleting IDs:", ids);
            const { error } = await supabase.from(tableName).delete().in("id", ids);
            if (!error) await fetchFn();
            clearSelection();
            return error;
        };
    }


    return {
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
    };
}
