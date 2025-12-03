import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    title:        { type: String, required: true, trim: true },
    description:  { type: String, trim: true },
    department:   { type: String, required: true },

    // File info (Excel, PDF, whatever)
    fileUrl:      { type: String, required: true },      // path to uploaded file
    fileType:     { type: String, default: "xlsx" },

    // Workflow control
    status: {
      type: String,
      enum: [
        "draft",              // created but not submitted
        "submitted",          // user submitted, pending review
        "under_review",       // reviewer/HR editing
        "needs_correction",   // reviewer returned to user
        "resubmitted",        // user sent corrected version
        "approved",           // reviewer approved
        "confirmed",          // manager confirmed
        "published"           // visible to all
      ],
      default: "draft",
      index: true
    },

    // Related users
    submittedBy:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true , index: true },
    assignedReviewer:{ type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedBy:      { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    confirmedBy:     { type: mongoose.Schema.Types.ObjectId, ref: "User" },


    // Comments and corrections
    comments: [
      {
        by:      { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        text:    String,
        date:    { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("Report", reportSchema);
