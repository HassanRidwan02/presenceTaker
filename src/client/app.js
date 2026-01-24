const form = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const matricInput = document.getElementById("matricNumber");
const list = document.getElementById("studentList");

async function loadStudents() {
  const res = await fetch("/api/students");
  const students = await res.json();

  list.innerHTML = "";

  students.forEach(student => {
    const li = document.createElement("li");
    li.innerHTML = `
      <input value="${student.name}" class="name-edit">
      <input value="${student.matricNumber || ''}" class="matric-edit" placeholder="Matric No">
      <div class='btns'>
        <button class="save">Save</button>
        <button class="delete">Delete</button>
      </div>
    `;

    li.querySelector(".save").onclick = async () => {
      await fetch(`/api/students/${student.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: li.querySelector(".name-edit").value,
          matricNumber: li.querySelector(".matric-edit").value
        })
      });
    };

    li.querySelector(".delete").onclick = async () => {
      await fetch(`/api/students/${student.id}`, {
        method: "DELETE"
      });
      loadStudents();
    };

    list.appendChild(li);
  });
}

form.onsubmit = async e => {
  e.preventDefault();

  await fetch("/api/students", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: nameInput.value,
      matricNumber: matricInput.value
    })
  });

  nameInput.value = "";
  matricInput.value = "";
  loadStudents();
};

// Export to Excel function
async function exportToExcel() {
  const res = await fetch("/api/students");
  const students = await res.json();

  if (students.length === 0) {
    alert("No students to export!");
    return;
  }

  // Prepare data for Excel
  const data = students.map((student, index) => ({
    "S/N": index + 1,
    "Name": student.name,
    "Matric Number": student.matricNumber || "N/A"
  }));

  // Create worksheet and workbook
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

  // Generate filename with current date
  const date = new Date().toISOString().split('T')[0];
  const filename = `attendance_${date}.xlsx`;

  // Download file
  XLSX.writeFile(workbook, filename);
}

// Export to PDF function
async function exportToPDF() {
  const res = await fetch("/api/students");
  const students = await res.json();

  if (students.length === 0) {
    alert("No students to export!");
    return;
  }

  // Access jsPDF from window object
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Add title
  doc.setFontSize(18);
  doc.text("Student Attendance List", 14, 20);

  // Add date
  doc.setFontSize(11);
  const date = new Date().toLocaleDateString();
  doc.text(`Generated: ${date}`, 14, 30);

  // Add table headers
  doc.setFontSize(12);
  let y = 45;
  doc.text("S/N", 14, y);
  doc.text("Name", 35, y);
  doc.text("Matric Number", 120, y);

  // Add horizontal line
  doc.line(14, y + 2, 196, y + 2);

  // Add student data
  doc.setFontSize(10);
  y += 10;

  students.forEach((student, index) => {
    if (y > 280) { // Add new page if needed
      doc.addPage();
      y = 20;
    }

    doc.text(String(index + 1), 14, y);
    doc.text(student.name, 35, y);
    doc.text(student.matricNumber || "N/A", 120, y);
    y += 8;
  });

  // Generate filename with current date
  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `attendance_${dateStr}.pdf`;

  // Download file
  doc.save(filename);
}

// Wire up export buttons
document.getElementById("exportExcel").onclick = exportToExcel;
document.getElementById("exportPDF").onclick = exportToPDF;

loadStudents();
