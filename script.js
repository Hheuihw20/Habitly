 
// 1. Default Habit Data


const defaultHabits = [

    {
        id: 1,
        name: "Reading",
        emoji: "📚",
        completedDates: []
    },

    {
        id: 2,
        name: "Drink Water",
        emoji: "💧",
        completedDates: []
    },

    {
        id: 3,
        name: "Exercise",
        emoji: "🏋️",
        completedDates: []
    },

    {
        id: 4,
        name: "Meditation",
        emoji: "🧘",
        completedDates: []
    },

    {
        id: 5,
        name: "Coding",
        emoji: "💻",
        completedDates: []
    }

];



// 2. Select HTML Elements


const habitList = document.getElementById("habitList");

const habitForm = document.getElementById("habitForm");

const habitInput = document.getElementById("habitInput");

const message = document.getElementById("message");

const completedHabits = document.getElementById("completedHabits");

const progressBar = document.getElementById("progressBar");

const progressText = document.getElementById("progressText");

const emojiButtons = document.querySelectorAll(".emoji-btn");

const quoteText = document.getElementById("quoteText");

const quoteAuthor = document.getElementById("quoteAuthor");

const currentDate = document.getElementById("currentDate");

let selectedEmoji = "📚";
let currentFilter = "all";

const STORAGE_KEY = "habitly_habits";







// 3. Display Messages


function showMessage(text, type) {

    message.textContent = text;

    message.className = type;

}



// 4. Load Habits from Local Storage


function loadHabits() {

    try {

        const savedHabits = localStorage.getItem(STORAGE_KEY);

        if (savedHabits !== null) {

            const parsedHabits = JSON.parse(savedHabits);

            if (
                Array.isArray(parsedHabits) &&
                parsedHabits.every(habit =>
                    habit &&
                    (typeof habit.id === "number" ||
                     typeof habit.id === "string") &&
                    typeof habit.name === "string" &&
                    typeof habit.emoji === "string" &&
                    Array.isArray(habit.completedDates) &&
                    habit.completedDates.every(
                        date => typeof date === "string"
                    )
                )
            ) {

                return parsedHabits;

            }

            throw new Error("Invalid saved habit data");

        }

    } catch (error) {

        console.error("Error loading habits:", error);

        showMessage(
            "Saved habits could not be loaded.",
            "error"
        );

    }

    return defaultHabits.map(habit => ({

        ...habit,

        completedDates: []

    }));

}


let habits = loadHabits();



// 5. Save Habits to Local Storage


function saveHabits() {

    try {

        localStorage.setItem(

            STORAGE_KEY,

            JSON.stringify(habits)

        );

        return true;

    } catch (error) {

        console.error("Error saving habits:", error);

        showMessage(

            "Unable to save habits. Your changes may be lost after refresh.",

            "error"

        );

        return false;

    }

}

// 6. Display Current Date


function displayDate() {

    const options = {

        weekday: "long",

        day: "numeric",

        month: "long",

        year: "numeric"

    };

    currentDate.textContent = new Date()

        .toLocaleDateString("en-IN", options);

}



// 8. Check Habit Completion


function isCompletedToday(habit) {

    return habit.completedDates.includes(getToday());

}



// 9. Create a Habit Card


function createHabitCard(habit) {

    const streakBadge = document.createElement("p");

    streakBadge.className = "streak-badge";

    const streak = calculateStreak(habit.completedDates);

    streakBadge.textContent = `🔥 ${streak} day streak`;

    const completed = isCompletedToday(habit);

    const card = document.createElement("article");

    card.className = completed

        ? "habit-card completed"

        : "habit-card";


    // Emoji

    const emoji = document.createElement("span");

    emoji.className = "habit-emoji";

    emoji.textContent = habit.emoji;


    // Habit Name

    const name = document.createElement("h3");

    name.textContent = habit.name;


    // Habit Status

    const status = document.createElement("p");

    status.className = "habit-status";

    status.textContent = completed

        ? "✓ Completed today"

        : "Not completed today";


    // Button Container

    const actions = document.createElement("div");

    actions.className = "card-actions";


    // Complete Button

    const completeButton = document.createElement("button");

    completeButton.type = "button";

    completeButton.className = completed

        ? "complete-btn done"

        : "complete-btn";

    completeButton.textContent = completed

        ? "✓ Done · Undo"

        : "Complete";

    completeButton.setAttribute("aria-pressed", completed);

    completeButton.addEventListener("click", function () {

        toggleHabit(habit.id);

    });


    // Delete Button

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.className = "delete-btn";

    deleteButton.textContent = "🗑";

    deleteButton.setAttribute(

        "aria-label",

        `Delete ${habit.name}`

    );

    deleteButton.addEventListener("click", function () {

        deleteHabit(habit.id);

    });


    // Append Elements

    actions.append(completeButton, deleteButton);

    card.append(emoji, name, status, streakBadge, actions);

    return card;

}



// 10. Render All Habits


function renderHabits(habitData) {

    habitList.innerHTML = "";

    const filteredHabits = getFilteredHabits(habitData);

    if (filteredHabits.length === 0) {

        const emptyState = document.createElement("div");

        emptyState.className = "empty-state";

        emptyState.textContent = habitData.length === 0
            ? "No habits yet. Add your first habit!"
            : "No habits match this filter.";

        habitList.appendChild(emptyState);

    } else {

        filteredHabits.forEach(habit => {

            const card = createHabitCard(habit);

            habitList.appendChild(card);

        });

    }

    updateSummary();
    renderWeeklyChart();
}



// 11. Emoji Selection


emojiButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        emojiButtons.forEach(function (item) {

            item.classList.remove("selected");

            item.setAttribute("aria-pressed", "false");

        });

        button.classList.add("selected");

        button.setAttribute("aria-pressed", "true");

        selectedEmoji = button.dataset.emoji;

    });

});



// 12. Add New Habit


function addHabit(event) {

    event.preventDefault();

    const habitName = habitInput.value.trim();


    // Empty Input Validation

    if (habitName === "") {

        showMessage(

            "Please enter a habit name.",

            "error"

        );

        habitInput.focus();

        return;

    }


    // Duplicate Habit Validation

    const duplicate = habits.some(function (habit) {

        return habit.name.toLowerCase()

            === habitName.toLowerCase();

    });


    if (duplicate) {

        showMessage(

            "This habit already exists. Try a different name.",

            "error"

        );

        return;

    }


    // Create New Habit

    const newHabit = {

        id: crypto.randomUUID(),

        name: habitName,

        emoji: selectedEmoji,

        completedDates: []

    };


    // Add Habit to Array

    habits.push(newHabit);


    // Save and Render

    const saved = saveHabits();

    renderHabits(habits);


    // Clear Input

    habitInput.value = "";

    habitInput.focus();

    if (saved) {

        showMessage(

            "Habit added successfully!",

            "success"

        );

    }

}



// 13. Form Submit Event


habitForm.addEventListener("submit", addHabit);



// 14. Complete or Undo Habit


function toggleHabit(id) {

    const habit = habits.find(function (item) {

        return item.id === id;

    });


    if (!habit) {

        return;

    }


    const today = getToday();


    // Undo Completion

    if (habit.completedDates.includes(today)) {

        habit.completedDates = habit.completedDates.filter(

            function (date) {

                return date !== today;

            }

        );

    } else {

        // Mark as Completed

        habit.completedDates.push(today);

    }


    saveHabits();

    renderHabits(habits);

}



// 15. Delete Habit


function deleteHabit(id) {

    const habit = habits.find(function (item) {

        return item.id === id;

    });


    if (!habit) {

        return;

    }


    const confirmed = confirm(

        `Are you sure you want to delete "${habit.name}"?`

    );


    if (!confirmed) {

        return;

    }


    habits = habits.filter(function (item) {

        return item.id !== id;

    });


    const saved = saveHabits();

    renderHabits(habits);

    if (saved) {

        showMessage(

            "Habit deleted successfully.",

            "success"

        );

    }

}



// 16. Update Live Summary


function updateSummary() {

    const total = habits.length;

    const completed = habits.filter(habit =>
        isCompletedToday(habit)
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("completedHabits")
        .textContent = `${completed}/${total}`;

    document.getElementById("bestStreak")
        .textContent = `${getBestStreak()} days`;

    document.getElementById("weeklyCompletion")
        .textContent = `${getWeeklyCompletion()}%`;

    progressText.textContent = `${percentage}%`;

    progressBar.style.width = `${percentage}%`;

}


// ======================================
// 17. Fallback Quotes
// ======================================

const fallbackQuotes = [

    {
        quote: "Small steps every day lead to big changes.",
        author: "Habitly"
    },

    {
        quote: "Progress is more important than perfection.",
        author: "Habitly"
    },

    {
        quote: "Make today count.",
        author: "Habitly"
    },

    {
        quote: "Consistency builds better habits.",
        author: "Habitly"
    },

    {
        quote: "Focus on becoming better than yesterday.",
        author: "Habitly"
    }

];


// ======================================
// 18. Fetch Daily Quote
// ======================================

async function fetchQuote() {

    quoteText.textContent = "Loading...";

    quoteAuthor.textContent = "";


    try {

        const response = await fetch(

            "https://dummyjson.com/quotes/random"

        );


        if (!response.ok) {

            throw new Error("Failed to fetch quote");

        }


        const data = await response.json();

        if (
            typeof data.quote !== "string" ||
            typeof data.author !== "string"
        ) {

            throw new Error("Invalid quote response");

        }


        quoteText.textContent = `"${data.quote}"`;

        quoteAuthor.textContent = `— ${data.author}`;


    } catch (error) {

        console.error("Quote API Error:", error);


        const randomIndex = Math.floor(

            Math.random() * fallbackQuotes.length

        );


        const fallback = fallbackQuotes[randomIndex];


        quoteText.textContent = `"${fallback.quote}"`;

        quoteAuthor.textContent = `— ${fallback.author}`;

    }

}


// ======================================
// 19. Initialize Application
// ======================================

function initializeApp() {

    displayDate();

    renderHabits(habits);

    fetchQuote();

}




// Refresh daily status if the date changes
// while the website is open.




function getDateString(daysAgo = 0) {

    const date = new Date();

    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1)
        .padStart(2, "0");

    const day = String(date.getDate())
        .padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function calculateStreak(completedDates) {

    let streak = 0;

    let daysAgo = 0;

    if (!completedDates.includes(getDateString(0))) {
        daysAgo = 1;
    }

    while (
        completedDates.includes(getDateString(daysAgo))
    ) {

        streak++;

        daysAgo++;

    }


    return streak;
}

function getToday() {
    return getDateString(0);
}


console.log(calculateStreak(testDates));

function getFilteredHabits(habitData) {

    if (currentFilter === "done") {

        return habitData.filter(habit =>
            isCompletedToday(habit)
        );

    }

    if (currentFilter === "pending") {

        return habitData.filter(habit =>
            !isCompletedToday(habit)
        );

    }

    return habitData;
}

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(item => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        renderHabits(habits);

    });

});

function getDailyPercentage(date) {

    if (habits.length === 0) {
        return 0;
    }

    const completed = habits.filter(habit =>
        habit.completedDates.includes(date)
    ).length;

    return (completed / habits.length) * 100;
}
function getWeeklyData() {

    const weeklyData = [];

    for (let i = 6; i >= 0; i--) {

        const date = getDateString(i);

        const day = new Date();

        day.setDate(day.getDate() - i);

        const dayName = day.toLocaleDateString(
            "en-IN",
            { weekday: "short" }
        );

        weeklyData.push({

            date: date,

            day: dayName,

            percentage: getDailyPercentage(date),

            isToday: i === 0

        });

    }

    return weeklyData;
}
function renderWeeklyChart() {

    const weeklyChart =
        document.getElementById("weeklyChart");

    const weeklyData = getWeeklyData();

    weeklyChart.innerHTML = "";

    weeklyData.forEach(day => {

        const column = document.createElement("div");

        column.className = "chart-column";

        column.innerHTML = `

            <span class="chart-percentage">
                ${Math.round(day.percentage)}%
            </span>

            <div class="bar-track">

                <div class="chart-bar
                    ${day.isToday ? "today" : ""}"

                    style="height: ${day.percentage}%">

                </div>

            </div>

            <span class="chart-label">
                ${day.day}
            </span>

        `;

        weeklyChart.appendChild(column);

    });

}

function getBestStreak() {

    return habits.reduce((best, habit) => {

        const streak = calculateStreak(
            habit.completedDates
        );

        return Math.max(best, streak);

    }, 0);

}

function getWeeklyCompletion() {

    const weeklyData = getWeeklyData();

    const totalPercentage = weeklyData.reduce(
        (sum, day) => sum + day.percentage,
        0
    );

    return Math.round(totalPercentage / 7);
}

// Initialize Application

initializeApp();


// Automatically refresh when the date changes

let displayedDay = getToday();

setInterval(function () {

    if (getToday() !== displayedDay) {

        displayedDay = getToday();

        displayDate();

        renderHabits(habits);

        fetchQuote();

    }

}, 30000);