const departmentService = require("./department.service");

async function list(req, res, next) {
  try {
    const departments = await departmentService.listDepartments();
    res.json(departments);
  } catch (err) {
    next(err);
  }
}

module.exports = { list };