import { useEffect, useState } from "react";
import { roomService } from "../../services/roomService";
import RoomModal from "./RoomModal";

const TYPE_CONFIG = {
    Lecture:    { color: "#3b82f6", icon: "📖" },
    Lab:        { color: "#8b5cf6", icon: "🖥️" },
    Seminar:    { color: "#10b981", icon: "📋" },
    Auditorium: { color: "#f59e0b", icon: "🎭" },
};

export default function Rooms() {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openModal, setOpenModal] = useState(false);
    const [editData, setEditData] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [search, setSearch] = useState("");

    const fetchRooms = async () => {
        setLoading(true);
        const data = await roomService.getRooms();
        setRooms(data);
        setLoading(false);
    };

    useEffect(() => { fetchRooms(); }, []);

    const handleAdd = () => { setEditData(null); setOpenModal(true); };
    const handleEdit = (r) => { setEditData(r); setOpenModal(true); };
    const handleDelete = async (id) => {
        await roomService.deleteRoom(id);
        setDeleteConfirm(null);
        fetchRooms();
    };

    const filtered = rooms.filter(
        (r) =>
            r.name?.toLowerCase().includes(search.toLowerCase()) ||
            r.type?.toLowerCase().includes(search.toLowerCase()) ||
            r.building?.toLowerCase().includes(search.toLowerCase())
    );

    const maxCapacity = Math.max(...rooms.map((r) => Number(r.capacity) || 0), 1);

    return (
        <div className="animate-fadeIn">
            <div className="page-header">
                <div className="page-title">
                    <h1>🏫 Rooms</h1>
                    <p>
                        {rooms.length} room{rooms.length !== 1 ? "s" : ""} configured
                    </p>
                </div>
                <button className="btn btn-primary" onClick={handleAdd}>
                    + Add Room
                </button>
            </div>

            <div style={{ marginBottom: 16 }}>
                <input
                    className="form-input"
                    placeholder="🔍  Search rooms..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ maxWidth: 340 }}
                />
            </div>

            <div className="table-container">
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner" />
                        Loading rooms...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🏫</div>
                        <div className="font-semibold">No rooms found</div>
                        <div className="text-sm text-muted">
                            {search ? "Try a different search" : "Click 'Add Room' to get started"}
                        </div>
                    </div>
                ) : (
                    <table className="table-styled">
                        <thead>
                            <tr>
                                <th>Room</th>
                                <th>Type</th>
                                <th>Capacity</th>
                                <th>Location</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((r) => {
                                const cfg = TYPE_CONFIG[r.type] || { color: "#6366f1", icon: "🏫" };
                                const capPercent = Math.round(
                                    (Number(r.capacity) / maxCapacity) * 100
                                );
                                return (
                                    <tr key={r.id}>
                                        <td>
                                            <div className="avatar-row">
                                                <div
                                                    className="avatar"
                                                    style={{
                                                        background: `${cfg.color}20`,
                                                        border: `1px solid ${cfg.color}40`,
                                                        fontSize: 18,
                                                    }}
                                                >
                                                    {cfg.icon}
                                                </div>
                                                <strong
                                                    style={{
                                                        fontSize: 14,
                                                        color: "var(--text-primary)",
                                                    }}
                                                >
                                                    {r.name}
                                                </strong>
                                            </div>
                                        </td>
                                        <td>
                                            <span
                                                className="badge"
                                                style={{
                                                    background: `${cfg.color}18`,
                                                    color: cfg.color,
                                                    border: `1px solid ${cfg.color}30`,
                                                }}
                                            >
                                                {r.type || "Unknown"}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                                <div
                                                    style={{
                                                        width: 60,
                                                        height: 4,
                                                        background: "rgba(255,255,255,0.08)",
                                                        borderRadius: 2,
                                                        overflow: "hidden",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            height: "100%",
                                                            width: `${capPercent}%`,
                                                            background: cfg.color,
                                                            borderRadius: 2,
                                                        }}
                                                    />
                                                </div>
                                                <span
                                                    style={{
                                                        fontSize: 13,
                                                        fontWeight: 600,
                                                        color: "var(--text-primary)",
                                                    }}
                                                >
                                                    {r.capacity} seats
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <span
                                                style={{
                                                    fontSize: 12.5,
                                                    color: "var(--text-muted)",
                                                }}
                                            >
                                                {[r.building, r.floor]
                                                    .filter(Boolean)
                                                    .join(" · ") || "—"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="btn btn-sm btn-warning"
                                                    onClick={() => handleEdit(r)}
                                                >
                                                    ✏️ Edit
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => setDeleteConfirm(r)}
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {openModal && (
                <RoomModal
                    onClose={() => setOpenModal(false)}
                    refresh={fetchRooms}
                    editData={editData}
                />
            )}

            {deleteConfirm && (
                <div className="modal-backdrop">
                    <div className="confirm-dialog">
                        <div className="confirm-icon">⚠️</div>
                        <div className="confirm-title">Delete Room?</div>
                        <div className="confirm-desc">
                            Are you sure you want to delete{" "}
                            <strong>{deleteConfirm.name}</strong>? This cannot be undone.
                        </div>
                        <div className="confirm-actions">
                            <button className="btn btn-ghost" onClick={() => setDeleteConfirm(null)}>
                                Cancel
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={() => handleDelete(deleteConfirm.id)}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}