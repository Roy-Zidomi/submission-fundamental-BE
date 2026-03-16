const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const usersRoutes = require("./routes/usersRoutes");
const authRoutes = require("./routes/authRoutes");
const companiesRoutes = require("./routes/companiesRoutes");
const categoriesRoutes = require("./routes/categoriesRoutes");
const jobsRoutes = require("./routes/jobsRoutes");
const applicationsRoutes = require("./routes/applicationsRoutes");
const bookmarksRoutes = require("./routes/bookmarksRoutes");
const documentsRoutes = require("./routes/documentsRoutes");
const profileRoutes = require("./routes/profileRoutes");
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.get("/", (_req, res) => {
  res.json({
    status: "success",
    message: "OpenJob API is running",
  });
});

app.use("/users", usersRoutes);
app.use("/authentications", authRoutes);
app.use("/companies", companiesRoutes);
app.use("/categories", categoriesRoutes);
app.use("/jobs", jobsRoutes);
app.use("/applications", applicationsRoutes);
app.use("/bookmarks", bookmarksRoutes);
app.use("/documents", documentsRoutes);
app.use("/profile", profileRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
