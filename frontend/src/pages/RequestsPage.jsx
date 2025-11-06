import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function RequestsPage() {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const inc = await api.get("/swap/incoming");
      const out = await api.get("/swap/outgoing");
      setIncoming(inc.data);
      setOutgoing(out.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=>{ fetch(); }, []);

  const respond = async (id, accepted) => {
    try {
      await api.post(`/swap/swap-response/${id}`, { accepted });
      fetch();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Requests</h2>
      {loading ? <div>Loading...</div> : (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="card">
            <h3 className="font-semibold mb-3">Incoming</h3>
            {incoming.length === 0 && <div className="text-slate-500">No incoming requests</div>}
            <div className="space-y-3">
              {incoming.map(req => (
                <div key={req._id} className="border rounded p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold">{req.requester?.name} requested your slot</div>
                      <div className="text-sm text-slate-600">{req.mySlot?.title} ↔ {req.theirSlot?.title}</div>
                      <div className="text-xs text-slate-400">{new Date(req.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="flex gap-2">
                      <button className="btn border bg-red-500 px-3 py-1" onClick={()=>respond(req._id, false)}>Reject</button>
                      <button className="btn bg-green-500 text-white px-3 py-1" onClick={()=>respond(req._id, true)}>Accept</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-3">Outgoing</h3>
            {outgoing.length === 0 && <div className="text-slate-500">No outgoing requests</div>}
            <div className="space-y-3">
              {outgoing.map(req => (
                <div key={req._id} className="border rounded p-3">
                  <div className="font-semibold">{req.theirSlot?.owner?.name} — {req.status}</div>
                  <div className="text-sm text-slate-600">{req.mySlot?.title} → {req.theirSlot?.title}</div>
                  <div className="text-xs text-slate-400">{new Date(req.createdAt).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
