import express from "express";
import fs from "fs";

const app = express();
const PORT = 3000;

// Middleware to parse JSON body
app.use(express.json());

// ---------- Helper Functions ----------

// Read data from db.json
const readData = () => {
  const data = fs.readFileSync("db.json", "utf-8");
  return JSON.parse(data);
};

// Write data to db.json
const writeData = (data) => {
  fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
};

// ---------- Routes ----------

// GET /students → Fetch all students
app.get("/students", (req, res) => {
  const data = readData();
  res.status(200).json(data.students);
});

// POST /students → Add new student
app.post("/students", (req, res) => {
  const data = readData();
  const { id, name, course, year } = req.body;

  // Validation
  if (!id || !name || !course || !year) {
    return res.status(400).json({
      message: "All fields (id, name, course, year) are required"
    });
  }

  // Check if student already exists
  const exists = data.students.find(student => student.id === id);
  if (exists) {
    return res.status(409).json({
      message: "Student with this ID already exists"
    });
  }

  data.students.push({ id, name, course, year });
  writeData(data);

  res.status(201).json({
    message: "Student added successfully"
  });
});

// PUT /students → Update student by id
app.put("/students", (req, res) => {
  const data = readData();
  const { id, name, course, year } = req.body;

  const student = data.students.find(student => student.id === id);

  if (!student) {
    return res.status(404).json({
      message: "Student not found"
    });
  }

  // Update fields if provided
  if (name) student.name = name;
  if (course) student.course = course;
  if (year) student.year = year;

  writeData(data);

  res.status(200).json({
    message: "Student updated successfully"
  });
});

// DELETE /students/:id → Delete student by id
app.delete("/students/:id", (req, res) => {
  const data = readData();
  const id = Number(req.params.id);

  const index = data.students.findIndex(student => student.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: "Student not found"
    });
  }

  data.students.splice(index, 1);
  writeData(data);

  res.status(200).json({
    message: "Student deleted successfully"
  });
});

// ---------- Server ----------
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
