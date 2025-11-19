//array to store all courses and the currently filtered courses
let courses = [];
let filteredCourses = [];

//course class deinition 
class Course {
    constructor(data) {
        this.id = data.id;                   // course code/ID
        this.title = data.title;             // course title
        this.department = data.department;   // department offering the course
        this.level = data.level;             // course level (e.g., 100, 200)
        this.credits = data.credits;         // number of credits
        this.instructor = data.instructor;   // instructor name
        this.semester = data.semester;       // semester offered (e.g., Fall 2025)
        this.description = data.description; // course description
    }

    // Returns an HTML snippet representing this course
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

// Listen for when a file is selected in the file input
document.getElementById("fileInput").addEventListener("change", loadJSON);

function loadJSON(event) {
    const file = event.target.files[0]; // get the selected file

    if (!file) return; // exit if no file selected

    const reader = new FileReader(); // FileReader reads file contents

    reader.onload = function (e) {
        try {
            const data = JSON.parse(e.target.result); // parse JSON content

            if (!Array.isArray(data)) {
                throw new Error("JSON must contain an array."); // ensure the JSON is an array
            }

            // Convert each item in JSON array into a Course object
            courses = data.map(c => new Course(c));

            // Initially, filteredCourses is the same as all courses
            filteredCourses = [...courses];

            document.getElementById("errorMsg").textContent = ""; // clear any previous errors

            generateFilterOptions(); //populate dropdowns
            displayCourses(); //show all courses 

        } catch (err) {
            //show error if invalid
            document.getElementById("errorMsg").textContent = "Invalid JSON file format.";
            courses = [];
            filteredCourses = [];
        }
    };

    reader.readAsText(file); // triggers 'onload' when file is read
}

/* ------------------------- FILTER DROPDOWNS ------------------------- */

function generateFilterOptions() {
    // Create a dropdown for each filter with unique values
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
    displayCourses(); //update the displayed courses 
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
    const [season, year] = sem.split(" "); // split "Fall 2025" into ["Fall", "2025"]
    const order = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 }; // seasonal order
    return parseInt(year) * 10 + order[season]; // gives numeric value for sorting
}

/* ------------------------- DISPLAY COURSES ------------------------- */

function displayCourses() {
    const listDiv = document.getElementById("courseList");
    listDiv.innerHTML = ""; //clear previous courses 

    filteredCourses.forEach(course => {
        const div = document.createElement("div");
        div.classList.add("course-item");
        div.textContent = course.id; //display course ID

        div.addEventListener("click", () => {
            document.getElementById("courseDetails").innerHTML = course.getHTML();
        });

        listDiv.appendChild(div);
    });

    if (filteredCourses.length === 0) {
        listDiv.innerHTML = "<p>No courses found.</p>";
    }
}
