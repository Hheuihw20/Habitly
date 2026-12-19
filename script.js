 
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

const totalHabits = document.getElementById("totalHabits");

const completedHabits = document.getElementById("completedHabits");

const remainingHabits = document.getElementById("remainingHabits");

const progressBar = document.getElementById("progressBar");

const progressText = document.getElementById("progressText");

const emojiButtons = document.querySelectorAll(".emoji-btn");

const quoteText = document.getElementById("quoteText");

const quoteAuthor = document.getElementById("quoteAuthor");

const currentDate = document.getElementById("currentDate");

let selectedEmoji = "📚";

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



// 6. Get Today's Local Date


function getToday() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1)
        .padStart(2, "0");

    const day = String(date.getDate())
        .padStart(2, "0");

    return `${year}-${month}-${day}`;

}



// 7. Display Current Date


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

    card.append(emoji, name, status, actions);

    return card;

}



// 10. Render All Habits


function renderHabits(habitData) {

    habitList.innerHTML = "";


    // Empty State

    if (habitData.length === 0) {

        habitList.innerHTML = `

            <div class="empty-state">

                <h3>🌱 No habits yet!</h3>

                <p>
                    Add your first habit and start
                    building a better routine.
                </p>

            </div>

        `;

    } else {

        habitData.forEach(function (habit) {

            const card = createHabitCard(habit);

            habitList.appendChild(card);

        });

    }

    updateSummary();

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


    const completed = habits.filter(function (habit) {

        return isCompletedToday(habit);

    }).length;


    const remaining = total - completed;


    const percentage = total === 0

        ? 0

        : Math.round((completed / total) * 100);


    totalHabits.textContent = total;


    completedHabits.textContent =

        `${completed}/${total}`;


    remainingHabits.textContent = remaining;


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


initializeApp();


// Refresh daily status if the date changes
// while the website is open.

let displayedDay = getToday();

setInterval(function () {

    if (getToday() !== displayedDay) {

        displayedDay = getToday();

        displayDate();

        renderHabits(habits);

        fetchQuote();

    }

}, 30000);