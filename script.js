
// ======================================
// 1. Default Habit Data
// ======================================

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


// ======================================
// 2. Select HTML Elements
// ======================================

const habitList = document.getElementById("habitList");

const habitForm = document.getElementById("habitForm");

const habitInput = document.getElementById("habitInput");

const message = document.getElementById("message");

const completedHabits =
    document.getElementById("completedHabits");

const bestStreak =
    document.getElementById("bestStreak");

const weeklyCompletion =
    document.getElementById("weeklyCompletion");

const weeklyChart =
    document.getElementById("weeklyChart");

const progressBar =
    document.getElementById("progressBar");

const progressText =
    document.getElementById("progressText");

const progressTrack =
    document.querySelector(".progress-track");

const emojiButtons =
    document.querySelectorAll(".emoji-btn");

const filterButtons =
    document.querySelectorAll(".filter-btn");

const quoteText =
    document.getElementById("quoteText");

const quoteAuthor =
    document.getElementById("quoteAuthor");

const currentDate =
    document.getElementById("currentDate");

const themeToggle =
    document.getElementById("themeToggle");


// ======================================
// 3. Application State
// ======================================

const STORAGE_KEY = "habitly_habits";

const THEME_KEY = "habitly_theme";

let selectedEmoji = "📚";

let currentFilter = "all";


// ======================================
// 4. Display Messages
// ======================================

function showMessage(text, type) {

    message.textContent = text;

    message.className = type;

}


// ======================================
// 5. Dark Mode
// ======================================

function applyTheme(theme) {

    document.documentElement.dataset.theme = theme;

    if (theme === "dark") {

        themeToggle.textContent = "☀️";

        themeToggle.setAttribute(
            "aria-label",
            "Switch to light mode"
        );

    } else {

        themeToggle.textContent = "🌙";

        themeToggle.setAttribute(
            "aria-label",
            "Switch to dark mode"
        );

    }

}


function loadTheme() {

    let savedTheme = null;

    try {

        savedTheme = localStorage.getItem(THEME_KEY);

    } catch (error) {

        console.error("Unable to load theme:", error);

    }

    if (savedTheme === "dark" || savedTheme === "light") {

        applyTheme(savedTheme);

    } else {

        const prefersDark = window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches;

        applyTheme(prefersDark ? "dark" : "light");

    }

}


themeToggle.addEventListener("click", function () {

    const currentTheme =
        document.documentElement.dataset.theme;

    const newTheme =
        currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);

    try {

        localStorage.setItem(THEME_KEY, newTheme);

    } catch (error) {

        console.error("Unable to save theme:", error);

    }

});


// ======================================
// 6. Load Habits from LocalStorage
// ======================================

function loadHabits() {

    try {

        const savedHabits =
            localStorage.getItem(STORAGE_KEY);

        if (savedHabits !== null) {

            const parsedHabits = JSON.parse(savedHabits);

            if (

                Array.isArray(parsedHabits) &&

                parsedHabits.every(habit =>

                    habit &&

                    (
                        typeof habit.id === "number" ||
                        typeof habit.id === "string"
                    ) &&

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


// ======================================
// 7. Save Habits
// ======================================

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

            "Unable to save habits. Changes may be lost after refresh.",

            "error"

        );

        return false;

    }

}


// ======================================
// 8. Date Functions
// ======================================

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


function getToday() {

    return getDateString(0);

}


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


// ======================================
// 9. Habit Completion and Streaks
// ======================================

function isCompletedToday(habit) {

    return habit.completedDates.includes(getToday());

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


function getBestStreak() {

    return habits.reduce((best, habit) => {

        const streak = calculateStreak(
            habit.completedDates
        );

        return Math.max(best, streak);

    }, 0);

}


// ======================================
// 10. Create Habit Card
// ======================================

function createHabitCard(habit) {

    const completed = isCompletedToday(habit);

    const streak = calculateStreak(
        habit.completedDates
    );

    const card = document.createElement("article");

    card.dataset.habitId = habit.id;

    card.className = completed

        ? "habit-card completed"

        : "habit-card";


    // Habit Emoji

    const emoji = document.createElement("span");

    emoji.className = "habit-emoji";

    emoji.textContent = habit.emoji;

    emoji.setAttribute("aria-hidden", "true");


    // Habit Name

    const name = document.createElement("h3");

    name.textContent = habit.name;


    // Habit Status

    const status = document.createElement("p");

    status.className = "habit-status";

    status.textContent = completed

        ? "✓ Completed today"

        : "Not completed today";


    // Streak Badge

    const streakBadge = document.createElement("p");

    streakBadge.className = "streak-badge";

    streakBadge.textContent =
        `🔥 ${streak} day streak`;


    // Button Container

    const actions = document.createElement("div");

    actions.className = "card-actions";


    // Complete Button

    const completeButton =
        document.createElement("button");

    completeButton.type = "button";

    completeButton.className = completed

        ? "complete-btn done"

        : "complete-btn";

    completeButton.textContent = completed

        ? "✓ Done · Undo"

        : "Complete";

    completeButton.setAttribute(
        "aria-pressed",
        String(completed)
    );

    completeButton.setAttribute(

        "aria-label",

        completed

            ? `Undo completion of ${habit.name}`

            : `Complete ${habit.name}`

    );

    completeButton.addEventListener("click", () => {

        toggleHabit(habit.id);

    });


    // Delete Button

    const deleteButton =
        document.createElement("button");

    deleteButton.type = "button";

    deleteButton.className = "delete-btn";

    deleteButton.textContent = "🗑";

    deleteButton.setAttribute(

        "aria-label",

        `Delete ${habit.name}`

    );

    deleteButton.addEventListener("click", () => {

        deleteHabit(habit.id);

    });


    // Append Elements

    actions.append(completeButton, deleteButton);

    card.append(

        emoji,

        name,

        status,

        streakBadge,

        actions

    );

    return card;

}


// ======================================
// 11. Habit Filters
// ======================================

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

            item.setAttribute(
                "aria-pressed",
                "false"
            );

        });

        button.classList.add("active");

        button.setAttribute(
            "aria-pressed",
            "true"
        );

        renderHabits(habits);

    });

});


// ======================================
// 12. Render Habit Cards
// ======================================

function renderHabits(habitData) {

    habitList.innerHTML = "";

    const filteredHabits =
        getFilteredHabits(habitData);

    if (filteredHabits.length === 0) {

        const emptyState =
            document.createElement("div");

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


// ======================================
// 13. Emoji Selection
// ======================================

emojiButtons.forEach(button => {

    button.addEventListener("click", () => {

        emojiButtons.forEach(item => {

            item.classList.remove("selected");

            item.setAttribute(
                "aria-pressed",
                "false"
            );

        });

        button.classList.add("selected");

        button.setAttribute(
            "aria-pressed",
            "true"
        );

        selectedEmoji = button.dataset.emoji;

    });

});


// ======================================
// 14. Add New Habit
// ======================================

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


    // Duplicate Validation

    const duplicate = habits.some(habit =>

        habit.name.toLowerCase() ===
        habitName.toLowerCase()

    );

    if (duplicate) {

        showMessage(

            "This habit already exists. Try a different name.",

            "error"

        );

        habitInput.focus();

        return;

    }


    // Create Unique ID

    const id = typeof globalThis.crypto?.randomUUID === "function"

        ? globalThis.crypto.randomUUID()

        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;


    // Create Habit

    const newHabit = {

        id: id,

        name: habitName,

        emoji: selectedEmoji,

        completedDates: []

    };

    habits.push(newHabit);

    const saved = saveHabits();

    renderHabits(habits);

    habitInput.value = "";

    habitInput.focus();

    if (saved) {

        showMessage(

            "Habit added successfully!",

            "success"

        );

    }

}


habitForm.addEventListener("submit", addHabit);


// ======================================
// 15. Animation Helper
// ======================================

function restartAnimation(element, className) {

    if (!element) {

        return;

    }

    element.classList.remove(className);

    void element.offsetWidth;

    element.classList.add(className);

}


// ======================================
// 16. Complete or Undo Habit
// ======================================

function toggleHabit(id) {

    const habit = habits.find(item => item.id === id);

    if (!habit) {

        return;

    }

    const today = getToday();

    const previousStreak =
        calculateStreak(habit.completedDates);

    const previousBest = getBestStreak();

    const wasCompleted =
        habit.completedDates.includes(today);


    // Complete or Undo

    if (wasCompleted) {

        habit.completedDates =
            habit.completedDates.filter(

                date => date !== today

            );

    } else {

        habit.completedDates.push(today);

    }


    // Save and Render

    saveHabits();

    renderHabits(habits);


    // Calculate Updated Streak

    const newStreak =
        calculateStreak(habit.completedDates);


    // Find Newly Rendered Card

    const card = Array.from(

        document.querySelectorAll(".habit-card")

    ).find(item =>

        item.dataset.habitId === String(id)

    );


    // Trigger Animations

    if (card) {

        const button =
            card.querySelector(".complete-btn");

        const streakBadge =
            card.querySelector(".streak-badge");


        // Complete Button Pop

        if (!wasCompleted && button) {

            restartAnimation(button, "pop");

        }


        // Streak Badge Bump

        if (previousStreak !== newStreak) {

            restartAnimation(streakBadge, "bump");

        }

        button?.focus({ preventScroll: true });

    } else {

        document.querySelector(".filter-btn.active")
            ?.focus({ preventScroll: true });

    }


    // Best Streak Animation

    if (previousBest !== getBestStreak()) {

        restartAnimation(bestStreak, "bump");

    }

}


// ======================================
// 17. Delete Habit
// ======================================

function deleteHabit(id) {

    const habit = habits.find(item => item.id === id);

    if (!habit) {

        return;

    }

    const confirmed = confirm(

        `Are you sure you want to delete "${habit.name}"?`

    );

    if (!confirmed) {

        return;

    }

    const previousBest = getBestStreak();

    habits = habits.filter(item => item.id !== id);

    const saved = saveHabits();

    renderHabits(habits);

    if (previousBest !== getBestStreak()) {

        restartAnimation(bestStreak, "bump");

    }

    document.querySelector(".filter-btn.active")
        ?.focus({ preventScroll: true });

    if (saved) {

        showMessage(

            "Habit deleted successfully.",

            "success"

        );

    }

}


// ======================================
// 18. Weekly Progress Calculations
// ======================================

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


function getWeeklyCompletion() {

    const weeklyData = getWeeklyData();

    const totalPercentage = weeklyData.reduce(

        (sum, day) => sum + day.percentage,

        0

    );

    return Math.round(totalPercentage / 7);

}


// ======================================
// 19. Render Weekly Chart
// ======================================

function renderWeeklyChart() {

    const weeklyData = getWeeklyData();

    weeklyChart.innerHTML = "";

    weeklyData.forEach(day => {

        const column =
            document.createElement("div");

        column.className = day.isToday

            ? "chart-column current-day"

            : "chart-column";

        column.setAttribute(

            "aria-label",

            `${day.day}, ${Math.round(day.percentage)}% completed${day.isToday ? ", today" : ""}`

        );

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


// ======================================
// 20. Update Live Statistics
// ======================================

function updateSummary() {

    const total = habits.length;

    const completed = habits.filter(habit =>

        isCompletedToday(habit)

    ).length;

    const percentage = total === 0

        ? 0

        : Math.round((completed / total) * 100);

    const best = getBestStreak();

    completedHabits.textContent =
        `${completed}/${total}`;

    bestStreak.textContent =
        `${best} ${best === 1 ? "day" : "days"}`;

    weeklyCompletion.textContent =
        `${getWeeklyCompletion()}%`;

    progressText.textContent =
        `${percentage}%`;

    progressBar.style.width =
        `${percentage}%`;

    progressTrack.setAttribute(

        "aria-valuenow",

        String(percentage)

    );

}


// ======================================
// 21. Fallback Quotes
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
// 22. Fetch Motivational Quote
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

        quoteAuthor.textContent = `By ${data.author}`;

    } catch (error) {

        console.warn("Quote API unavailable:", error);

        const randomIndex = Math.floor(

            Math.random() * fallbackQuotes.length

        );

        const fallback = fallbackQuotes[randomIndex];

        quoteText.textContent =
            `"${fallback.quote}"`;

        quoteAuthor.textContent =
            `By ${fallback.author}`;

    }

}


// ======================================
// 23. Initialize Application
// ======================================

function initializeApp() {

    loadTheme();

    displayDate();

    renderHabits(habits);

    fetchQuote();

}


// ======================================
// 24. Automatic Date Refresh
// ======================================

let displayedDay = getToday();

setInterval(function () {

    if (getToday() !== displayedDay) {

        displayedDay = getToday();

        displayDate();

        renderHabits(habits);

        fetchQuote();

    }

}, 30000);


// Start Application

initializeApp();
