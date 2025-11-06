import React, { useState } from "react";
import api from "../services/api";

export default function SwapModal({ slot, mySlots, onClose, onDone }) {
  const [selected, setSelected] = useState(mySlots[0]?._id || "");
  const [loading, setLoading] = useState(false);
  const createRequest = async () => {
    if (!selected) return alert("Choose your slot to offer");
    setLoading(true);
    try {
      await api.post("/swap/swap-request", { mySlotId: selected, theirSlotId: slot._id });
      alert("Swap request created");
      onDone();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed");
    } finally {
      setLoading(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
        <h3 className="text-lg font-semibold">Request to swap for: {slot.title}</h3>
        <p className="text-sm text-slate-600">Owner: {slot.owner?.name || "Unknown"}</p>

        <div className="mt-4">
          <label className="text-sm block mb-2">Choose one of your SWAPPABLE slots to offer</label>
          <select value={selected} onChange={(e)=>setSelected(e.target.value)} className="w-full border rounded px-3 py-2">
            <option value="">-- select --</option>
            {mySlots.map(m => <option key={m._id} value={m._id}>{m.title} — {new Date(m.startTime).toLocaleString()}</option>)}
          </select>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="btn border bg-blue-500 px-3 py-1">Cancel</button>
          <button onClick={createRequest} className="btn bg-blue-500 text-white px-3 py-1" disabled={loading}>{loading ? "Sending..." : "Send Request"}</button>
        </div>
      </div>
    </div>
  );
}
