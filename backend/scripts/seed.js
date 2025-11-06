import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import connectDB from "../src/db/index.js";
import { User } from "../src/models/user.model.js";
import { Event } from "../src/models/event.model.js";

const run = async () => {
  try {
    await connectDB();
    // Create two users
    const u1 = await User.findOneAndUpdate({ email: "alice@example.com" }, { name: "Alice", email: "alice@example.com", password: "password" }, { upsert: true, setDefaultsOnInsert: true });
    const u2 = await User.findOneAndUpdate({ email: "bob@example.com" }, { name: "Bob", email: "bob@example.com", password: "password" }, { upsert: true, setDefaultsOnInsert: true });

    // ensure events
    await Event.deleteMany({}); // reset for seed
    const now = new Date();
    const later = new Date(now.getTime() + 60 * 60 * 1000);

    await Event.create([
      { title: "Alice Meeting", startTime: now, endTime: later, status: "SWAPPABLE", owner: u1._id },
      { title: "Alice Work", startTime: new Date(now.getTime() + 2 * 3600 * 1000), endTime: new Date(now.getTime() + 3 * 3600 * 1000), status: "BUSY", owner: u1._id },
      { title: "Bob Focus", startTime: new Date(now.getTime() + 24 * 3600 * 1000), endTime: new Date(now.getTime() + 24 * 3600 * 1000 + 3600 * 1000), status: "SWAPPABLE", owner: u2._id },
      { title: "Bob Errand", startTime: new Date(now.getTime() + 26 * 3600 * 1000), endTime: new Date(now.getTime() + 27 * 3600 * 1000), status: "BUSY", owner: u2._id }
    ]);

    console.log("Seed complete");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();
