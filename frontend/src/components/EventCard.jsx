import React from "react";
import dayjs from "dayjs";

export default function EventCard({ event, onMakeSwappable, onDelete, children }) {
  return (
    <div className="card flex flex-col gap-2">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold">{event.title}</h3>
          <div className="text-sm text-slate-500">{dayjs(event.startTime).format("MMM D, YYYY HH:mm")} — {dayjs(event.endTime).format("HH:mm")}</div>
        </div>
        <div className="text-sm px-3 py-1 rounded-full text-white" style={{ background: event.status === "SWAPPABLE" ? "#059669" : event.status === "SWAP_PENDING" ? "#f59e0b" : "#6366f1" }}>
          {event.status}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {onMakeSwappable && <button onClick={()=>onMakeSwappable(event)} className="btn border bg-blue-500 px-3 py-1 rounded">Make Swappable</button>}
        {onDelete && <button onClick={()=>onDelete(event)} className="btn border bg-blue-500 px-3 py-1 rounded text-red-600">Delete</button>}
        <div className="ml-auto">{children}</div>
      </div>
    </div>
  );
}
