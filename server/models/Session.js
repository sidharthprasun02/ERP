import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: true },
    digest: { type: String, unique: true, required: true, select: false },
    version: { type: Number, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true },
);
export const Session = mongoose.model("Session", schema, "erp_sessions");
