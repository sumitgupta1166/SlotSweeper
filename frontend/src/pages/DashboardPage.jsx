import React, { useEffect, useState } from "react";
import api from "../services/api";
import EventCard from "../components/EventCard";

export default function DashboardPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [status, setStatus] = useState("BUSY");

  const fetchEvents = async () => {
    setLoading(true);
    const res = await api.get("/events/my");
    setEvents(res.data);
    setLoading(false);
  };

  useEffect(()=> { fetchEvents(); }, []);

  const createEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post("/events", { title, startTime: start, endTime: end, status });
      setTitle(""); setStart(""); setEnd(""); setStatus("BUSY");
      fetchEvents();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed");
    }
  };

  const makeSwappable = async (ev) => {
    try {
      await api.patch(`/events/${ev._id}`, { status: "SWAPPABLE" });
      fetchEvents();
    } catch (err) { alert("Failed"); }
  };

  const deleteEvent = async (ev) => {
    if (!confirm("Delete this event?")) return;
    try {
      await api.delete(`/events/${ev._id}`);
      fetchEvents();
    } catch (err) { alert("Delete failed"); }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">My Events</h2>

      <form onSubmit={createEvent} className="card mb-6 grid sm:grid-cols-3 gap-3">
        <input value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Title" className="border rounded px-3 py-2" />
        <input value={start} onChange={(e)=>setStart(e.target.value)} placeholder="Start (ISO)" className="border rounded px-3 py-2" />
        <input value={end} onChange={(e)=>setEnd(e.target.value)} placeholder="End (ISO)" className="border rounded px-3 py-2" />
        <select value={status} onChange={(e)=>setStatus(e.target.value)} className="border rounded px-3 py-2">
          <option value="BUSY">BUSY</option>
          <option value="SWAPPABLE">SWAPPABLE</option>
        </select>
        <div className="sm:col-span-2 flex gap-2">
          <button className="btn border bg-blue-500 text-white">Create event</button>
        </div>
      </form>

      {loading ? <div>Loading...</div> :
        <div className="grid gap-3">
          {events.length === 0 && <div className="text-slate-500">No events yet</div>}
          {events.map(ev => (
            <EventCard key={ev._id} event={ev} onMakeSwappable={makeSwappable} onDelete={deleteEvent} />
          ))}
        </div>
      }
    </div>
  );
}
