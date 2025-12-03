// models/Notification.js (Enhanced)

import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
     // REQUIRED: Who receives the notification
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true 
    },

    // OPTIONAL: Who triggered the notification (e.g., the manager who approved)
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    // REQUIRED: What kind of notification is it
    type: {
        type: String,
        enum: ['report_submitted', 'status_change', 'needs_correction', 'published'],
        required: true
    },

    // REQUIRED: The specific Report or Submission ID the notification relates to
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true 
    },

    message: {
        type: String,
        required: true // Message should ideally always be present
    },

    read: { 
        type: Boolean, 
        default: false 
    }
  },
  { timestamps: true } // Tracks createdAt and updatedAt automatically
);

// added 
notificationSchema.index({ userId: 1, read: 1 });

export default mongoose.model("Notification", notificationSchema);