🌱 Habitly – Daily Habit Tracker
Habitly is a responsive habit tracking web application that helps users build consistent routines, monitor daily progress, and stay motivated.

Developed as part of the CodGen Frontend Development Internship (Weeks 1–4).
Live Demo
- Visit Habitly
- GitHub Repository
Features
- Add habits with custom names and emojis.
- Mark habits as complete, undo completion, and delete habits.
- Prevent empty and duplicate habit names.
- Track consecutive-day streaks and the best current streak.
- View daily progress and a seven-day completion chart.
- Filter habits by All, Done Today, and Pending.
- Save habits and completion history using LocalStorage.
- Fetch motivational quotes with offline fallback quotes.
- Switch between light and dark themes with saved preferences and system theme detection.
- Enjoy card fade-in, button pop, chart growth, and streak animations.
- Use responsive layouts, keyboard focus indicators, accessible button labels, and reduced-motion support.
Technologies Used
Technology	Purpose
HTML5	Page structure and semantic elements
CSS3	Responsive layouts, themes and animations
JavaScript (ES6+)	Habit management, DOM manipulation and calculations
LocalStorage	Habit data and theme persistence
Fetch API	Motivational quote retrieval
Git and GitHub	Version control
GitHub Pages	Web hosting
Quote API: DummyJSON
Project Structure
Habitly/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/          # Add project screenshots here
Getting Started
1. Clone the repository:
   git clone https://github.com/Hheuihw20/Habitly.git
   cd Habitly
2. Open the project folder in VS Code.
3. Open index.html using the Live Server extension, or open it directly in a modern browser.
4. Start adding and tracking habits. No npm installation or backend setup is required.
How to Use
1. Enter a habit name and choose an emoji.
2. Click Add Habit.
3. Click Complete when you finish a habit for the day.
4. Review your streaks, daily progress and weekly chart.
5. Use the filters to view completed or pending habits.
6. Click the moon or sun button to switch themes.
Habit data is stored locally in your browser. It is not synchronized across devices. The weekly chart uses the current habit list to calculate completion percentages for the last seven days.
Development Journey
Week	Milestone
Week 1	Static dashboard and responsive HTML/CSS layout
Week 2	Dynamic habit management, validation, LocalStorage and quote API
Week 3	Streak calculations, weekly chart, live statistics and filters
Week 4	Dark mode, animations, accessibility and final design polish
Screenshots
<!-- Capture actual screenshots and save them in the assets folder. Then remove the comment markers around the following Markdown. --><!--
### Light Mode
![Habitly light mode](assets/light-mode.png)

### Dark Mode
![Habitly dark mode](assets/dark-mode.png)

### Mobile View
![Habitly mobile view](assets/mobile-view.png)
-->Learning Outcomes
This project provided practical experience with JavaScript array methods, DOM manipulation, date handling, browser storage, asynchronous API requests, CSS variables, responsive design, accessibility and Git workflows.
Developer
Himanshu Raj
BCA Student | Frontend Development Intern
GitHub Profile
Acknowledgements
Thanks to CodGen for the internship project brief and learning opportunity.
