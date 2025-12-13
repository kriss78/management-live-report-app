import express from "express";
import mongoose from "mongoose"; //needed for ObjectId conversion as needed
import auth from "../middleware/auth.js";
import { allowRoles } from "../middleware/roles.js";
import Submission from "../models/Submission.js";
import Report from "../models/Report.js";
import Notification from "../models/Notification.js"

const router = express.Router();
/* ----------------------------------------------------
    ROUTE  GET DYNAMIC REVIEW LIST
   GET /api/reviews?status=pending, approved, rejected, etc.
   This replaces the old '/pending' route.
---------------------------------------------------- */
router.get("/", auth, allowRoles("reviewer", "manager"), async (req, res) => {
    try {
        const { status } = req.query; // Capture the status query (e.g., ?status=pending)
        const findQuery = {};

        // 1. Build the query object based on the 'status' filter
        if (status) {
            // Ensure status is valid before querying (optional safety check)
            const validStatuses = ["submitted", "approved", "needs_correction", "published"];
            if (status === 'pending') {
                findQuery.status = 'submitted'; // Map frontend 'pending' to backend 'submitted'
            } else if (validStatuses.includes(status)) {
                findQuery.status = status;
            } else {
                return res.status(400).json({ msg: "Invalid status filter." });
            }
        } else {
            // Default: If no status is specified, return submissions needing action or approval
            findQuery.status = { $in: ["submitted", "approved", "needs_correction"] };
        }

        // 2. Fetch submissions and populate the parent Report data
        const submissions = await Submission.find(findQuery)
            .populate({
                path: 'reportId',
                select: 'title description status department period'  // added department and period
            })
            // Populate the author of the submission
            .populate({
              path: 'submittedBy',
              select: 'username' //may add user 'name role'
            })  
            .sort({ createdAt: 1 })
            .select("submittedBy fileUrl status createdAt remarks"); // include fileUrl and remarks

        // 3. Map the data to a clean format for the frontend
        const reviewList = submissions
            .filter(sub => sub.reportId) // Ensuring  parent report exists
            .map(sub => ({
                _id: sub._id,
                reportId: sub.reportId._id, // ID of the parent Report
                title: sub.reportId.title,
                description: sub.reportId.description,

                department: sub.reportId.department, // added
                period: sub.reportId.period,         // added
                fileUrl: sub.fileUrl, //added Include the submission file URL
                status: sub.status, //added Include the current submission status
                
                submittedAt: sub.createdAt,
                // Note: Frontend will need to fetch authorName separately if it requires it for the table view
                author : sub.submittedBy ? sub.submittedBy.username : 'N/A', //added  Access the populated username
            }));

        res.json(reviewList);
    } catch (err) {
        res.status(500).json({ msg: "Error fetching reviews.", error: err.message });
    }
});



/* ---------------------------------------------------- to remove but must understand why we replace it
   ROUTE GET PENDING SUBMISSIONS (For ReviewPanel)
   GET /api/reviews/pending

router.get("/pending", auth, allowRoles("reviewer", "manager"), async (req, res) => {
    try {
        // Find submissions with status "submitted" and populate the parent Report data
        const pendingSubmissions = await Submission.find({ status: "submitted" })
            .populate({
                path: 'reportId',
                select: 'title description status' 
            })
            .sort({ createdAt: 1 })
            .select("submittedBy status createdAt"); 

        // Map and clean up the data for the frontend display
        const reviewList = pendingSubmissions
            .filter(sub => sub.reportId) // Ensure parent report exists
            .map(sub => ({
                _id: sub._id,
                title: sub.reportId.title,
                description: sub.reportId.description,
                submittedAt: sub.createdAt
            }));

        res.json(reviewList);
    } catch (err) {
        res.status(500).json({ msg: "Error fetching pending reviews.", error: err.message });
    }
});

---------------------------------------------------- */

/* ----------------------------
   ROUTE  REVIEWER ACTION (Approve/Reject)
   POST /api/reviews/:submissionId/approve  OR  /api/reviews/:submissionId/reject
-----------------------------*/
//express will not support (approve|reject) an we will use post insted of put we gonna use post, then we add the logic 
//router.put("/:submissionId/:action(approve|reject)", auth, allowRoles("reviewer", "manager"), async (req, res) => {
  
  router.post("/:submissionId/:action", auth, allowRoles("reviewer", "manager"), async (req, res) => {
  try {
    const { submissionId, action } = req.params;

    //---logic added + needs_correction
    const validActions = ["approve","reject","needs_correction"];
    if (!validActions.includes(action)) {
        return res.status(400).json({ msg: "Invalid action. Use 'approve' or 'reject'." });
    }
    //---end logic
    const newStatus = action === "approve" ? "approved" : "needs_correction";
    const remarks = req.body.remarks;

    const submission = await Submission.findById(submissionId);
    if (!submission) return res.status(404).json({ msg: "Submission not found" });

    // Update submission and parent report status
    submission.status = newStatus;
    submission.remarks = remarks || ""; // Store reviewer comments on the submission
    submission.reviewedBy = req.user.id; // Track who reviewed it
    if (remarks) submission.remarks = remarks;
    await submission.save();

    // sync status to parent report
    const report = await Report.findById(submission.reportId);
    if (report) {
      report.status = newStatus;
      report.lastReviewedAt = Date.now(); //added
      await report.save();
    }
    // --- send notification ---
   /* await Notification.create({
      userId: submission.submittedBy,
      senderId: req.user.id,
      type: newStatus === "approved" ? "status_change" : "needs_correction",
      targetId: submission.reportId_id, // Submission targ to reportId_id not only to id
      message: `Your submission for report ${report?.title || submission.reportId} is now ${newStatus}.`
    }); */
    await Notification.create({
        userId: submission.submittedBy,
        senderId: req.user.id,
        type: action, // may use the up one , previous commented up
        // if type is newStatus, message: `Your report "${report?.title || submission.reportId}" was marked as ${newStatus.replace('_', ' ')}.`
        targetId: submission.reportId, 
        message: `Your submission for report ${report?.title || submission.reportId} was ${action}d.`
      });

    // res.json({ msg: "Submission updated", submission });
    res.json({ msg: `Submission ${action}d successfully`, submission });

  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

/* ----------------------------
   ROUTE  Manager confirms publication (PUT is fine for updates)
   PUT /api/reviews/:submissionId/confirm
-----------------------------*/
router.put("/:submissionId/confirm", auth, allowRoles("manager"), async (req, res) => {
  try {
    const { submissionId } = req.params;

    const submission = await Submission.findById(submissionId);
    if (!submission) return res.status(404).json({ msg: "Submission not found" });

    submission.status = "published"; // not "approved"
    await submission.save();

    //import Notification from "../models/Notification.js"; //put right after Sbmission.save()


    const report = await Report.findById(submission.reportId);
    if (report) {
      report.status = "published";
      report.confirmedBy = req.user.id;
      report.publishedAt = Date.now(); //added to record publish time
      await report.save();
    }
    // --- manager publishes * notify original submitter ---
    await Notification.create({
      userId: submission.submittedBy,
      // added ,more important for clarification
      senderId: req.user.id, //1 Manager ID
      type: 'published', //2 Set specific type
      targetId: submission.reportId, //3 Link to the master report
      message: `Your report ${report?.title || submission.reportId} has been published.`
    });

    res.json({ msg: "Report published", report });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

/* ----------------------------
   ROUTE Get timeline of a report’s submissions
   GET /api/reviews/timeline/:reportId
-----------------------------*/
router.get("/timeline/:reportId", auth, async (req, res) => {
  try {
    const list = await Submission.find({ reportId: req.params.reportId })
      .populate ({
        path: 'submittedBy',
        select: 'username' //may add user 'name role too '
      })
      .sort({ createdAt: 1 })
      .select("fileUrl period status remarks createdAt updatedAt reviewdBy"); //added reviewdBy

    res.json(list);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

/* ----------------------------
   ROUTE  Fetch notifications (for any user)
   GET /api/reviews/notifications
-----------------------------*/
router.get("/notifications", auth, async (req, res) => {
  try {
    const list = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

export default router;
