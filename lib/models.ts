import { Schema, model, models } from "mongoose";

const FeedbackAttachmentSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    resourceType: { type: String, default: "image" },
    name: { type: String, default: "" },
    bytes: { type: Number, default: 0 },
  },
  { _id: false }
);

const FeedbackSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: "" },
    category: { type: String, default: "General" },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    rating: { type: Number, default: null, min: 1, max: 5 },
    attachments: { type: [FeedbackAttachmentSchema], default: [] },
    status: {
      type: String,
      enum: ["new", "reviewed", "resolved"],
      default: "new",
    },
    emailStatus: { type: String, default: "" },
  },
  { timestamps: true, collection: "feedbacks" }
);

export const FeedbackModel = models.Feedback || model("Feedback", FeedbackSchema);
