import mongoose from "mongoose";
import { incidentSeverity, incidentStatus } from "../shared/schema.js";

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    service: { type: String, required: true },
    severity: { type: String, enum: incidentSeverity, required: true },
    status: { type: String, enum: incidentStatus, required: true, default: "OPEN" },
    owner: { type: String },
    summary: { type: String },
  },
  {
    timestamps: true,
  }
);

incidentSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export const IncidentModel =
  mongoose.models.Incident || mongoose.model("Incident", incidentSchema);
