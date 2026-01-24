// --- Global Variables ---
const form = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const matricInput = document.getElementById("matricNumber");
const list = document.getElementById("studentList");

// Navigation
const navBtns = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view-section");

// Attendance
const attendanceList = document.getElementById("attendanceList");
const attendanceDateInput = document.getElementById("attendanceDate");

// Dashboard
const totalStudentsEl = document.getElementById("totalStudents");
const avgAttendanceEl = document.getElementById("avgAttendance");
const attendanceChartEl = document.getElementById("attendanceChart");
let chartInstance = null;


// --- Initial Setup ---
// Set default date to today
const today = new Date().toISOString().split("T")[0];
attendanceDateInput.value = today;

attendanceDateInput.onchange = loadAttendance;

// Navigation Logic
navBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    // Update Active Button
    navBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    // Show Target View
    const targetId = btn.getAttribute("data-target");
    views.forEach(view => {
      view.style.display = view.id === targetId ? "block" : "none";
      if (view.id === targetId) view.classList.add("active");
    });

    // Trigger Load Actions based on View
    if (targetId === "attendance-view") loadAttendance();
    if (targetId === "dashboard-view") updateDashboard();
  });
});


// --- Student Management ---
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
      alert("Saved!");
    };

    li.querySelector(".delete").onclick = async () => {
      if (confirm("Are you sure?")) {
        await fetch(`/api/students/${student.id}`, {
          method: "DELETE"
        });
        loadStudents();
      }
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


// --- Attendance Management ---
async function loadAttendance() {
  const date = attendanceDateInput.value;
  if (!date) return;

  // 1. Get Students
  const studentRes = await fetch("/api/students");
  const students = await studentRes.json();

  // 2. Get All Attendance
  const attRes = await fetch("/api/attendance");
  const allAttendance = await attRes.json();

  // Filter for selected date
  // Note: In a real app with DB, we'd query by date on the server.
  // Here we filter client-side or assume small data size for now.
  const todaysAttendance = allAttendance.filter(r => r.date === date);

  attendanceList.innerHTML = "";

  if (students.length === 0) {
    attendanceList.innerHTML = "<p>No students found.</p>";
    return;
  }

  students.forEach(student => {
    // Find status if exists
    const record = todaysAttendance.find(r => r.studentId === student.id);
    const status = record ? record.status : null; // "Present" | "Absent" | null

    const li = document.createElement("li");
    li.innerHTML = `
      <span>${student.name}</span>
      <div class="attendance-toggle">
        <button class="attendance-btn present-btn ${status === 'Present' ? 'active' : ''}" onclick="mark('${date}', ${student.id}, 'Present')">Present</button>
        <button class="attendance-btn absent-btn ${status === 'Absent' ? 'active' : ''}" onclick="mark('${date}', ${student.id}, 'Absent')">Absent</button>
      </div>
    `;
    attendanceList.appendChild(li);
  });
}

window.mark = async (date, studentId, status) => {
  await fetch("/api/attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ studentId, date, status })
  });
  // Reload to update UI state
  loadAttendance();
};


// --- Dashboard & Analytics ---
async function updateDashboard() {
  const studentRes = await fetch("/api/students");
  const students = await studentRes.json();

  const attRes = await fetch("/api/attendance");
  const allAttendance = await attRes.json();

  // 1. Total Students
  totalStudentsEl.innerText = students.length;

  // 2. Average Attendance Rate
  const totalRecords = allAttendance.length;
  const presentRecords = allAttendance.filter(r => r.status === "Present").length;
  const rate = totalRecords === 0 ? 0 : Math.round((presentRecords / totalRecords) * 100);
  avgAttendanceEl.innerText = `${rate}%`;

  // 3. Render Chart (Attendance over time)
  renderChart(allAttendance);
}

function renderChart(data) {
  // Aggregate data by date
  const statsByDate = {};
  data.forEach(r => {
    if (!statsByDate[r.date]) statsByDate[r.date] = { present: 0, absent: 0 };
    if (r.status === "Present") statsByDate[r.date].present++;
    if (r.status === "Absent") statsByDate[r.date].absent++;
  });

  const dates = Object.keys(statsByDate).sort();
  const presentCounts = dates.map(d => statsByDate[d].present);
  const absentCounts = dates.map(d => statsByDate[d].absent);

  const ctx = attendanceChartEl.getContext("2d");

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: "bar", // or 'line'
    data: {
      labels: dates,
      datasets: [
        {
          label: "Present",
          data: presentCounts,
          backgroundColor: "#27ae60"
        },
        {
          label: "Absent",
          data: absentCounts,
          backgroundColor: "#e74c3c"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1
          }
        }
      }
    }
  });
}


// --- Exports (Existing) ---
async function exportToExcel() {
  /* ... reuse existing logic or keep separate ... */
  // For brevity, assuming simple re-link or copy if needed, 
  // but the existing functions were global. I'll re-declare them wrapper style 
  // or just leave them if they are clean.
  // Let's copy the clean versions for completeness since we overwrote app.js

  // ... Copying previous implementation ...
  const res = await fetch("/api/students");
  const students = await res.json();

  if (students.length === 0) {
    alert("No students to export!");
    return;
  }

  const data = students.map((student, index) => ({
    "S/N": index + 1,
    "Name": student.name,
    "Matric Number": student.matricNumber || "N/A"
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

  const date = new Date().toISOString().split('T')[0];
  const filename = `attendance_${date}.xlsx`;
  XLSX.writeFile(workbook, filename);
}

async function exportToPDF() {
  const res = await fetch("/api/students");
  const students = await res.json();

  if (students.length === 0) {
    alert("No students to export!");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Student Attendance List", 14, 20);

  doc.setFontSize(11);
  const date = new Date().toLocaleDateString();
  doc.text(`Generated: ${date}`, 14, 30);

  doc.setFontSize(12);
  let y = 45;
  doc.text("S/N", 14, y);
  doc.text("Name", 35, y);
  doc.text("Matric Number", 120, y);
  doc.line(14, y + 2, 196, y + 2);

  doc.setFontSize(10);
  y += 10;

  students.forEach((student, index) => {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }

    doc.text(String(index + 1), 14, y);
    doc.text(student.name, 35, y);
    doc.text(student.matricNumber || "N/A", 120, y);
    y += 8;
  });

  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `attendance_${dateStr}.pdf`;
  doc.save(filename);
}

document.getElementById("exportExcel").onclick = exportToExcel;
document.getElementById("exportPDF").onclick = exportToPDF;

// Initial Load
loadStudents();
