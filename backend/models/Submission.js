import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema({
    reportId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Report", 
        required: true, 
        index: true 
    }, 
    // Links back to the master Report
    // The file for that specific day
    fileUrl: { type: String, required: true },
    fileType: { type: String, default: "xlsx" },
    period: {
        type: String,
        enum: ["pending", "daily", "weekly", "monthly", "annual"],
        default: "pending", // Set the initial status clearly
        required: false
},
    // The date this submission corresponds to
    date: { type: Date, default: Date.now },
    remarks: { type: String },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // You can add a daily status here if needed
    status: { 
        type: String, 
        enum: ["submitted", "under_review", "needs_correction", "resubmitted", "approved"],
        default: "submitted",
        index: true 
    }
}, { timestamps: true });
// collection added
export default mongoose.model("Submission", submissionSchema ,{ collection: 'my_custom_submissions' });