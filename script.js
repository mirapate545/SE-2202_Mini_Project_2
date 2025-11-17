let courses = [];
let filteredCourses = [];

class Course {
    constructor(data) {
        this.id = data.id;
        this.title = data.title;
        this.department = data.department;
        this.level = data.level;
        this.credits = data.credits;
        this.instructor = data.instructor;
        this.semester = data.semester;
        this.description = data.description;
    }

    getHTML() {
        return `
            <h2>${this.id}</h2>
            <p><strong>Title:</strong> ${this.title}</p>
            <p><strong>Department:</strong> ${this.department}</p>
            <p><strong>Level:</strong> ${this.level}</p>
            <p><strong>Credits:</strong> ${this.credits}</p>
            <p><strong>Instructor:</strong> ${this.instructor}</p>
            <p><strong>Semester:</strong> ${this.semester}</p>
            <p>${this.description}</p>
        `;
    }
}

document.getElementById("fileInput").addEventListener("change", loadJSON);

function loadJSON(event) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
        try {
            const data = JSON.parse(e.target.result);

            if (!Array.isArray(data)) {
                throw new Error("JSON must contain an array.");
            }

            courses = data.map(c => new Course(c));
            filteredCourses = [...courses];

            document.getElementById("errorMsg").textContent = "";

            generateFilterOptions();
            displayCourses();

        } catch (err) {
            document.getElementById("errorMsg").textContent = "Invalid JSON file format.";
            courses = [];
            filteredCourses = [];
        }
    };

    reader.readAsText(file);
}

/* ------------------------- FILTER DROPDOWNS ------------------------- */

function generateFilterOptions() {
    makeDropdown("filterDepartment", [...new Set(courses.map(c => c.department))]);
    makeDropdown("filterLevel", [...new Set(courses.map(c => c.level))]);
    makeDropdown("filterCredits", [...new Set(courses.map(c => c.credits))]);
    makeDropdown("filterInstructor", [...new Set(courses.map(c => c.instructor))]);
}

function makeDropdown(id, items) {
    const select = document.getElementById(id);
    select.innerHTML = `<option value="All">All</option>`;
    items.forEach(i => {
        select.innerHTML += `<option value="${i}">${i}</option>`;
    });
}

/* ------------------------- APPLY FILTERS ------------------------- */

document.querySelectorAll(".filter-section select").forEach(sel =>
    sel.addEventListener("change", applyFilters)
);

function applyFilters() {
    filteredCourses = courses.filter(c => {
        return (
            matchFilter("filterDepartment", c.department) &&
            matchFilter("filterLevel", c.level) &&
            matchFilter("filterCredits", c.credits) &&
            matchFilter("filterInstructor", c.instructor)
        );
    });

    applySort(); // sorting is applied after filtering
    displayCourses();
}

function matchFilter(selectID, value) {
    const selected = document.getElementById(selectID).value;
    return selected === "All" || selected == value;
}

/* ------------------------- SORTING ------------------------- */

document.getElementById("sortBy").addEventListener("change", applySort);

function applySort() {
    const sortVal = document.getElementById("sortBy").value;

    if (sortVal === "idAZ")
        filteredCourses.sort((a, b) => a.id.localeCompare(b.id));

    else if (sortVal === "idZA")
        filteredCourses.sort((a, b) => b.id.localeCompare(a.id));

    else if (sortVal === "titleAZ")
        filteredCourses.sort((a, b) => a.title.localeCompare(b.title));

    else if (sortVal === "titleZA")
        filteredCourses.sort((a, b) => b.title.localeCompare(a.title));

    else if (sortVal === "semEarliest")
        filteredCourses.sort((a, b) => semToNum(a.semester) - semToNum(b.semester));

    else if (sortVal === "semLatest")
        filteredCourses.sort((a, b) => semToNum(b.semester) - semToNum(a.semester));
}

function semToNum(sem) {
    const [season, year] = sem.split(" ");
    const order = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };
    return parseInt(year) * 10 + order[season];
}

/* ------------------------- DISPLAY COURSES ------------------------- */

function displayCourses() {
    const listDiv = document.getElementById("courseList");
    listDiv.innerHTML = "";

    filteredCourses.forEach(course => {
        const div = document.createElement("div");
        div.classList.add("course-item");
        div.textContent = course.id;

        div.addEventListener("click", () => {
            document.getElementById("courseDetails").innerHTML = course.getHTML();
        });

        listDiv.appendChild(div);
    });

    if (filteredCourses.length === 0) {
        listDiv.innerHTML = "<p>No courses found.</p>";
    }
}
