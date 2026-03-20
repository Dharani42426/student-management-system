let students = [];
let editIndex = -1;
let chart;

// Load data
window.onload = function () {
    let stored = localStorage.getItem("students");
    students = stored ? JSON.parse(stored) : [];
    displayStudents();
};

// Display students
function displayStudents(data = students) {
    let list = document.getElementById("studentList");
    list.innerHTML = "";

    data.forEach((s, index) => {
        list.innerHTML += `
        <tr>
            <td>${s.id}</td>
            <td>${s.name}</td>
            <td>${s.age}</td>
            <td>${s.branch}</td>
            <td>
                <button class="edit" onclick="editStudent(${index})">Edit</button>
                <button class="delete" onclick="deleteStudent(${index})">Delete</button>
            </td>
        </tr>
        `;
    });

    updateDashboard();
    renderChart();
}

// Add student
function addStudent() {
    let name = document.getElementById("name").value.trim();
    let age = document.getElementById("age").value;
    let branch = document.getElementById("branch").value;

    if (name === "" || age === "" || branch === "") {
        alert("Please fill all fields");
        return;
    }

    if (age <= 0) {
        alert("Invalid age");
        return;
    }

    if (editIndex === -1) {
        students.push({ id: Date.now(), name, age, branch });
    } else {
        students[editIndex] = { ...students[editIndex], name, age, branch };
        editIndex = -1;
    }

    localStorage.setItem("students", JSON.stringify(students));

    document.getElementById("name").value = "";
    document.getElementById("age").value = "";
    document.getElementById("branch").value = "";

    displayStudents();
}

// Delete
function deleteStudent(index) {
    students.splice(index, 1);
    localStorage.setItem("students", JSON.stringify(students));
    displayStudents();
}

// Edit
function editStudent(index) {
    let s = students[index];
    document.getElementById("name").value = s.name;
    document.getElementById("age").value = s.age;
    document.getElementById("branch").value = s.branch;
    editIndex = index;
}

// Search
function searchStudent() {
    let q = document.getElementById("search").value.toLowerCase();
    displayStudents(students.filter(s => s.name.toLowerCase().includes(q)));
}

// Filter
function filterBranch(branch) {
    displayStudents(branch ? students.filter(s => s.branch === branch) : students);
}

// Sort
function sortStudents(type) {
    let sorted = [...students];

    if (type === "nameAsc") sorted.sort((a,b)=>a.name.localeCompare(b.name));
    else if (type === "nameDesc") sorted.sort((a,b)=>b.name.localeCompare(a.name));
    else if (type === "age") sorted.sort((a,b)=>a.age-b.age);

    displayStudents(sorted);
}

// Dashboard
function updateDashboard() {
    document.getElementById("totalCount").innerText = students.length;
    document.getElementById("cseCount").innerText = students.filter(s=>s.branch==="CSE").length;
    document.getElementById("eceCount").innerText = students.filter(s=>s.branch==="ECE").length;
    document.getElementById("eeeCount").innerText = students.filter(s=>s.branch==="EEE").length;
    document.getElementById("mechCount").innerText = students.filter(s=>s.branch==="MECH").length;
}

// Pie Chart with % labels
function renderChart() {
    let values = [
        students.filter(s=>s.branch==="CSE").length,
        students.filter(s=>s.branch==="ECE").length,
        students.filter(s=>s.branch==="EEE").length,
        students.filter(s=>s.branch==="MECH").length
    ];

    let total = values.reduce((a,b)=>a+b,0);

    let ctx = document.getElementById("branchChart").getContext("2d");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: ["CSE","ECE","EEE","MECH"],
            datasets: [{
                data: values,
                backgroundColor: ["#38bdf8","#22c55e","#f59e0b","#ef4444"]
            }]
        },
        options: {
            plugins: {
                legend: { position: "bottom" },
                datalabels: {
                    color: "#fff",
                    formatter: value => total ? ((value/total)*100).toFixed(1)+"%" : "0%"
                }
            }
        },
        plugins: [ChartDataLabels]
    });
}