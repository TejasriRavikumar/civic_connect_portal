const express = require("express");
const cors = require("cors");
const { CLIENT_URL } = require("./config/env");
const errorHandler = require("./middlewares/error.middleware");
const path = require("path");
const uploadRoutes = require("./modules/uploads/upload.routes");

const authRoutes = require("./modules/auth/auth.routes");
const userRoutes = require("./modules/users/user.routes");
const complaintRoutes = require("./modules/complaints/complaint.routes");
const lostfoundRoutes = require("./modules/lostfound/lostfound.routes");
const chatRoutes = require("./modules/chat/chat.routes");
const aiRoutes = require("./modules/ai/ai.routes");
const creditRoutes = require("./modules/credits/credit.routes");
const departmentRoutes = require("./modules/departments/department.routes");
const adminRoutes = require("./modules/admin/admin.routes");


const app = express();

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/lostfound", lostfoundRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/credits", creditRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));
app.use("/api/uploads", uploadRoutes);
app.use("/api/admin", adminRoutes);


app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use(errorHandler);

module.exports = app;