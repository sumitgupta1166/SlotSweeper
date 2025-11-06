import React from "react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="grid md:grid-cols-2 gap-6 items-center">
      <div>
        <h2 className="text-3xl font-bold">Swap time slots with teammates — easily</h2>
        <p className="mt-4 text-slate-600">Mark busy slots as swappable, browse others’ open slots and propose swaps. Built with React and Tailwind.</p>
        <div className="mt-6 flex gap-3">
          <Link to="/signup" className="btn border bg-blue-500 text-white">Get started</Link>
          <Link to="/marketplace" className="btn border">Browse marketplace</Link>
        </div>
      </div>
      <div className="card">
        <h3 className="font-semibold">How it works</h3>
        <ol className="mt-3 space-y-2 text-slate-600">
          <li>1. Create events on your calendar</li>
          <li>2. Mark an event as <strong>SWAPPABLE</strong></li>
          <li>3. Offer your swappable slot to swap for someone else’s</li>
          <li>4. Accept and the owners swap slots</li>
        </ol>
      </div>
    </div>
  );
}
