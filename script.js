let students = [];
let editIndex = null;

// Add or Update Student
document.getElementById("studentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const roll = document.getElementById("roll").value.trim();
  const course = document.getElementById("course").value.trim();
  const marks = document.getElementById("marks").value.trim();

  if (!name || !roll || !course || !marks) return alert("Please fill all fields!");

  const student = { name, roll, course, marks: parseInt(marks) };

  if (editIndex !== null) {
    students[editIndex] = student;
    editIndex = null;
  } else {
    students.push(student);
  }

  document.getElementById("studentForm").reset();
  renderTable();
});

// Render Student Table
function renderTable(filteredList = students) {
  const tbody = document.querySelector("#studentTable tbody");
  tbody.innerHTML = "";

  filteredList.forEach((s, i) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${i + 1}</td>
      <td>${s.name}</td>
      <td>${s.roll}</td>
      <td>${s.course}</td>
      <td class="${s.marks < 35 ? "low-marks" : ""}">${s.marks}</td>
      <td>
        <button class="action-btn edit-btn" onclick="editStudent(${i})">Edit</button>
        <button class="action-btn delete-btn" onclick="deleteStudent(${i})">Delete</button>
      </td>`;
    tbody.appendChild(row);
  });

  document.getElementById("count").textContent = `Total Students: ${students.length}`;
}

// Edit Student
function editStudent(index) {
  const s = students[index];
  document.getElementById("name").value = s.name;
  document.getElementById("roll").value = s.roll;
  document.getElementById("course").value = s.course;
  document.getElementById("marks").value = s.marks;
  editIndex = index;
}

// Delete Student
function deleteStudent(index) {
  if (confirm("Delete this student?")) {
    students.splice(index, 1);
    renderTable();
  }
}

// Search Filter
document.getElementById("search").addEventListener("input", (e) => {
  const value = e.target.value.toLowerCase();
  const filtered = students.filter(
    s => s.name.toLowerCase().includes(value) || s.roll.toLowerCase().includes(value)
  );
  renderTable(filtered);
});

// -----------------------------
// ⬇️ Download Excel
// -----------------------------
document.getElementById("downloadBtn").addEventListener("click", () => {
  if (students.length === 0) return alert("No data to download!");
  const worksheet = XLSX.utils.json_to_sheet(students);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
  XLSX.writeFile(workbook, "StudentData.xlsx");
});

// -----------------------------
// 📄 Download PDF
// -----------------------------
document.getElementById("pdfBtn").addEventListener("click", () => {
  if (students.length === 0) return alert("No data available to download!");

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("🎓 Student Management Report", 14, 15);
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

  const tableData = students.map((s, i) => [
    i + 1,
    s.name,
    s.roll,
    s.course,
    s.marks
  ]);

  doc.autoTable({
    head: [["#", "Name", "Roll No", "Course", "Marks"]],
    body: tableData,
    startY: 28,
    theme: "grid",
    styles: { halign: "center" },
    headStyles: { fillColor: [66, 133, 244] },
  });

  const pageHeight = doc.internal.pageSize.height;
  doc.text("© Student Management System", 14, pageHeight - 10);
  doc.save("StudentReport.pdf");
});
