import express from "express";
import multer from "multer";
import mongoose from "mongoose"; // added
import Report from "../models/Report.js";
import Submission from "../models/Submission.js";
import auth from "../middleware/auth.js";
import User from "../models/User.js"; // will catch it later , let first move on(system summary)

const router = express.Router();

// simple local storage for now
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const unique = Date.now() + "_" + file.originalname;
    cb(null, unique);
  }
});
const upload = multer({ storage });

/* -------------------------
   CREATE FIRST REPORT
-------------------------*/
router.post("/", auth, upload.single("file"), async (req, res) => {
  try {
    const { title, description, department, period: periodRaw } = req.body; // period added
    //CRITICAL FIX: Trim the string to remove \r\n and whitespace
    const period = periodRaw ? periodRaw.trim() : null;
    const fileUrl = req.file ? req.file.path : null;
    if (!fileUrl) return res.status(400).json({ msg: "Missing file" });

    const newReport = await Report.create({
      title,
      description,
      department,
      fileUrl,
      period: period, // added period field
      submittedBy: req.user.id,
      status: "submitted"
    });

    // automatic first submission record
    await Submission.create({
      reportId: newReport._id,
      fileUrl,
      submittedBy: req.user.id,
      period: period
    });

    res.status(201).json({ msg: "Report created", report: newReport });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

/* -------------------------
   ADD DAILY SUBMISSION
-------------------------*/
router.post("/:reportId/submissions", auth, upload.single("file"), async (req, res) => {
  try {
    const { reportId } = req.params;
    const {period: periodRaw} = req.body; //added 
    const period = periodRaw ? periodRaw.trim() : null;
    const fileUrl = req.file ? req.file.path : null;
    if (!fileUrl) return res.status(400).json({ msg: "Missing file" });

    const report = await Report.findById(reportId);
    if (!report) return res.status(404).json({ msg: "Report not found" });

    const newSubmission = await Submission.create({
      reportId,
      fileUrl,
      submittedBy: req.user.id,
      period: period // added
    });

    // track this in parent report
    //report.versions.push({ fileUrl, note: "daily submission" });
    report.status = "submitted";
    await report.save();

    res.status(201).json({ msg: "New submission added", submission: newSubmission });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

/* -------------------------
   GET ALL SUBMISSIONS FOR A REPORT
-------------------------*/
router.get("/:reportId/submissions", auth, async (req, res) => {
  try {
    const { reportId } = req.params;
    const list = await Submission.find({ reportId }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

/* -------------------------
        MY REPORTS replaced
router.get("/mine", auth, async (req, res) => {
  try {
    const list = await Report.find({ submittedBy: req.user.id })
        .sort({ createdAt: -1 }) // show newest first
        .select("title department period status createdAt");
    res.json(list);
  } catch (err) {
    res.status(500).json({ msg: "Error loading reports" });
  }
});
   
-------------------------*/


/* -------------------------
   MY REPORTS (FIXED TO INCLUDE LATEST FILE URL)
   GET /api/reports/mine
-------------------------*/
router.get("/mine", auth, async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const list = await Report.aggregate([
         // 1. Filter reports submitted by the current user
        { $match: { submittedBy: userId } },
 
        // 2. Join with the Submission collection
        { $lookup: {
            from: 'submissions', // The name of the collection (usually lowercase and plural)
            localField: '_id',  foreignField: 'reportId',
            as: 'latestSubmission' // Creates an array of all submissions for this report
        } },

        // 3. Unwind the submissions array (necessary for next sort)
        { $unwind: '$latestSubmission' },

        // 4. Sort the submissions by creation date (newest first)
        { $sort: { 'latestSubmission.createdAt': -1 } },

         // 5. Group back, but take only the first (newest) submission's fileUrl
         { $group: {
           _id: '$_id',
            title: { $first: '$title' },
            department: { $first: '$department' },
            period: { $first: '$period' },
            status: { $first: '$status' },
            createdAt: { $first: '$createdAt' },
            // THIS IS THE CRITICAL LINE: Get the fileUrl from the newest submission
            fileUrl: { $first: '$latestSubmission.fileUrl' }, 
        } },
        
        // 6. Final sort by report creation date
        { $sort: { createdAt: -1 } }
 ]);

    res.json(list);
 } catch (err) {
    res.status(500).json({ msg: "Error loading reports", error: err.message });
  }
});

/* -------------------------
   ... rest of the routes ...
-------------------------*/



/* -------------------------
   SYSTEM SUMMARY (Reports.jsx dashboard)
-------------------------*/

router.get("/summary", auth, async (req, res) => {
  try {
    const totalReports = await Report.countDocuments();
    const totalSubmissions = await Submission.countDocuments();
    const pendingReports = await Report.countDocuments({ status: "submitted" }); // instead of pending 
    const approvedReports = await Report.countDocuments({ status: "approved" });
    const rejectedReports = await Report.countDocuments({ status: "rejected" });

    const recentReports = await Report.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select("title status createdAt submittedBy")
      .populate('submittedBy', 'username'); // added 

      // Map the results to flatten the user data
    const recentReportsWithAuthor = recentReports.map(report => ({
      id: report._id,
      title: report.title,
      status: report.status,
      createdAt: report.createdAt,
      author: report.submittedBy ? report.submittedBy.username : 'N/A' // Access the populated username
     }));

    res.json({
      reports: totalReports,
      submissions: totalSubmissions,
      pending: pendingReports,
      approved: approvedReports,
      rejected: rejectedReports,
      recent: recentReportsWithAuthor,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to load summary." });
  }
});

export default router;

