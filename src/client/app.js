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

loadStudents();
