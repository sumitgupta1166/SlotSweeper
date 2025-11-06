import React, { useEffect, useState } from "react";
import api from "../services/api";
import EventCard from "../components/EventCard";
import SwapModal from "../components/SwapModal";

export default function MarketplacePage() {
  const [slots, setSlots] = useState([]);
  const [mySlots, setMySlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSwap, setShowSwap] = useState(false);
  const [targetSlot, setTargetSlot] = useState(null);

  const fetch = async () => {
    setLoading(true);
    const s = await api.get("/events/swappable");
    const mine = await api.get("/events/my");
    setSlots(s.data);
    setMySlots(mine.data.filter(m=>m.status==="SWAPPABLE"));
    setLoading(false);
  };

  useEffect(()=>{ fetch(); }, []);

  const openSwap = (slot) => {
    setTargetSlot(slot);
    setShowSwap(true);
  };

  const onSwapDone = () => {
    setShowSwap(false);
    setTargetSlot(null);
    fetch();
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Marketplace</h2>
      <div className="mb-4 text-sm text-slate-600">Other users' swappable slots</div>

      {loading ? <div>Loading...</div> : (
        <div className="grid md:grid-cols-2 gap-3">
          <div>
            <h3 className="font-semibold mb-2">Available slots</h3>
            <div className="space-y-3">
              {slots.map(s => (
                <div key={s._id}>
                  <EventCard event={s}>
                    <button className="btn bg-accent bg-blue-500 text-white" onClick={()=>openSwap(s)}>Request Swap</button>
                  </EventCard>
                </div>
              ))}
              {slots.length === 0 && <div className="text-slate-500">No swappable slots found.</div>}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Your swappable slots (choose one to offer)</h3>
            <div className="space-y-3">
              {mySlots.map(m => (
                <EventCard key={m._id} event={m}>
                  <div className="text-sm text-slate-500">Offer</div>
                </EventCard>
              ))}
              {mySlots.length === 0 && <div className="text-slate-500">You have no swappable slots. Mark some as SWAPPABLE in My Events.</div>}
            </div>
          </div>
        </div>
      )}

      {showSwap && targetSlot && (
        <SwapModal slot={targetSlot} mySlots={mySlots} onClose={()=>setShowSwap(false)} onDone={onSwapDone} />
      )}
    </div>
  );
}
