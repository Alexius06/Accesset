import { useState } from "react";
import { createPortal } from "react-dom";



export function ContextMenu({ position, onSelect, onDelete, onClose, selectedCount }) {
    const [confirming, setConfirming] = useState(false);
    if (!position) return null;
    return createPortal(
        <div className="absolute bg-white border rounded shadow z-50 w-40" style={{ top: position.y, left: position.x }}
            onClick={(e) => e.stopPropagation()} // stop bubbling
        >
            {/* ✅ Normal menu */}
            {!confirming && (
                <>
                    <button
                        className="block w-full text-left px-3 py-2 text-red-600 hover:bg-gray-100"
                        onClick={() => setConfirming(true)} // switch to confirm mode
                    >
                        Delete
                    </button>
                </>
            )}

            {/* ✅ Confirmation screen */}
            {confirming && (
                <div className="p-3 text-sm text-gray-600">
                    <p className="mb-2">
                        Are you sure you want to delete{" "}
                        <span className="font-bold">{selectedCount}</span>{" "}
                        {selectedCount === 1 ? "item" : "items"}?
                    </p>
                    <div className="flex justify-between">
                        <button
                            className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                            onClick={() => setConfirming(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                            onClick={() => {
                                onDelete();
                                onClose();
                            }}
                        >
                            Delete
                        </button>
                    </div>
                </div>
            )}
        </div>
    ,document.body);
}
