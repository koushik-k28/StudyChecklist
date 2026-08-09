import { useEffect, useMemo, useState } from "react";
import "./App.css";
import "./index.css";

function App() {
  // =========================================================
  // DATE HELPERS
  // =========================================================

  const getToday = () => {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60000);
    return localDate.toISOString().split("T")[0];
  };

  const today = getToday();

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const parseDate = (dateString) => {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const addDays = (dateString, amount) => {
    const date = parseDate(dateString);
    date.setDate(date.getDate() + amount);
    return formatDate(date);
  };

  const formatDisplayDate = (dateString) => {
    return parseDate(dateString).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getShortDay = (dateString) => {
    return parseDate(dateString).toLocaleDateString("en-IN", {
      weekday: "short",
    });
  };

  const getShortDate = (dateString) => {
    return parseDate(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  // =========================================================
  // CATEGORIES / PRIORITIES / THEMES
  // =========================================================

  const categories = [
    "Java",
    "DSA",
    "DBMS",
    "OS",
    "CN",
    "Web Development",
    "Others"
  ];

  const priorities = ["High", "Medium", "Low"];

  const themes = [
    { id: "neon", name: "Neon", icon: "🌌" },
    { id: "ocean", name: "Ocean", icon: "🌊" },
    { id: "sunset", name: "Sunset", icon: "🌅" },
    { id: "forest", name: "Forest", icon: "🌲" },
    { id: "light", name: "Light", icon: "☀️" },
  ];

  // =========================================================
  // TASKS
  // =========================================================

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("studyTasks");

    if (!saved) {
      return [];
    }

    try {
      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.map((task) => ({
        ...task,
        priority: task.priority || "Medium",
        reminder: task.reminder || "",
      }));
    } catch {
      return [];
    }
  });

  const [input, setInput] = useState("");
  const [category, setCategory] = useState("Java");
  const [priority, setPriority] = useState("Medium");
  const [taskDate, setTaskDate] = useState(today);
  const [taskReminder, setTaskReminder] = useState("");

  const [selectedDate, setSelectedDate] = useState(today);

  // =========================================================
  // VIEW
  // =========================================================

  const [view, setView] = useState("dashboard");

  // =========================================================
  // THEME
  // =========================================================

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("studyTheme") || "neon";
  });

  const [showThemes, setShowThemes] = useState(false);

  // =========================================================
  // DAILY GOAL
  // =========================================================

  const [dailyGoal, setDailyGoal] = useState(() => {
    const saved = localStorage.getItem("dailyGoal");

    if (!saved) {
      return 5;
    }

    const number = Number(saved);

    return Number.isFinite(number) && number > 0 ? number : 5;
  });

  const [goalInput, setGoalInput] = useState("");
  const [showGoalEditor, setShowGoalEditor] = useState(false);

  // =========================================================
  // WEEKLY
  // =========================================================

  const [weekOffset, setWeekOffset] = useState(0);

  // =========================================================
  // SEARCH / FILTER
  // =========================================================

  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterDate, setFilterDate] = useState("");

  // =========================================================
  // EDITING
  // =========================================================

  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("Java");
  const [editPriority, setEditPriority] = useState("Medium");
  const [editDate, setEditDate] = useState(today);
  const [editReminder, setEditReminder] = useState("");

  // =========================================================
  // REMINDERS
  // =========================================================

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  // =========================================================
  // SAVE DATA
  // =========================================================

  useEffect(() => {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("studyTheme", theme);
    document.body.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("dailyGoal", dailyGoal.toString());
  }, [dailyGoal]);

  // =========================================================
  // NOTIFICATIONS
  // =========================================================

  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      alert("Your browser does not support notifications.");
      return;
    }

    if (Notification.permission === "granted") {
      setNotificationsEnabled(true);
      return;
    }

    if (Notification.permission === "denied") {
      alert(
        "Notifications are blocked. Please enable them in your browser settings."
      );
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      if (permission === "granted") {
        setNotificationsEnabled(true);

        new Notification("Study Checklist 🔔", {
          body: "Reminders are now enabled!",
        });
      }
    } catch {
      console.log("Notification permission unavailable.");
    }
  };

  useEffect(() => {
    if ("Notification" in window) {
      setNotificationsEnabled(Notification.permission === "granted");
    }
  }, []);

  // =========================================================
  // REMINDER CHECKER
  // =========================================================

  useEffect(() => {
    const checkReminders = () => {
      if (!("Notification" in window)) {
        return;
      }

      if (Notification.permission !== "granted") {
        return;
      }

      const now = new Date();
      const currentDate = formatDate(now);

      const currentTime =
        String(now.getHours()).padStart(2, "0") +
        ":" +
        String(now.getMinutes()).padStart(2, "0");

      tasks.forEach((task) => {
        if (
          task.completed ||
          !task.reminder ||
          task.date !== currentDate
        ) {
          return;
        }

        if (task.reminder !== currentTime) {
          return;
        }

        const notificationKey = `reminder-${task.id}-${currentDate}-${currentTime}`;

        if (sessionStorage.getItem(notificationKey)) {
          return;
        }

        sessionStorage.setItem(notificationKey, "true");

        new Notification("Study Reminder 📚", {
          body: `${task.title} • ${task.priority || "Medium"} Priority`,
        });
      });
    };

    checkReminders();

    const interval = setInterval(checkReminders, 30000);

    return () => clearInterval(interval);
  }, [tasks]);

  // =========================================================
  // ADD TASK
  // =========================================================

  const addTask = (event) => {
    event.preventDefault();

    const trimmedInput = input.trim();

    if (!trimmedInput) {
      return;
    }

    const newTask = {
      id: Date.now() + Math.random().toString(36).substring(2, 8),
      title: trimmedInput,
      category,
      priority,
      date: taskDate,
      reminder: taskReminder,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((previousTasks) => [...previousTasks, newTask]);

    setInput("");
    setTaskReminder("");
    setPriority("Medium");
    setCategory("Java");
    setTaskDate(today);
  };

  // =========================================================
  // DELETE TASK
  // =========================================================

  const deleteTask = (id, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== id)
    );
  };

  // =========================================================
  // TOGGLE TASK
  // =========================================================

  const toggleTask = (id, event) => {
    if (event) {
      event.stopPropagation();
    }

    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
            }
          : task
      )
    );
  };

  // =========================================================
  // EDIT TASK
  // =========================================================

  const startEditingTask = (task, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditPriority(task.priority || "Medium");
    setEditDate(task.date);
    setEditReminder(task.reminder || "");
  };

  const cancelEditing = (event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    setEditingTaskId(null);
    setEditTitle("");
    setEditCategory("Java");
    setEditPriority("Medium");
    setEditDate(today);
    setEditReminder("");
  };

  const saveEditedTask = (event) => {
    event.preventDefault();
    event.stopPropagation();

    const trimmedTitle = editTitle.trim();

    if (!trimmedTitle) {
      return;
    }

    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === editingTaskId
          ? {
              ...task,
              title: trimmedTitle,
              category: editCategory,
              priority: editPriority,
              date: editDate,
              reminder: editReminder,
            }
          : task
      )
    );

    cancelEditing();
  };

  // =========================================================
  // SEARCH / FILTER
  // =========================================================

  const clearFilters = () => {
    setSearchQuery("");
    setFilterCategory("All");
    setFilterPriority("All");
    setFilterDate("");
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      const matchesCategory =
        filterCategory === "All" || task.category === filterCategory;

      const matchesPriority =
        filterPriority === "All" ||
        (task.priority || "Medium") === filterPriority;

      const matchesDate = !filterDate || task.date === filterDate;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPriority &&
        matchesDate
      );
    });
  }, [
    tasks,
    searchQuery,
    filterCategory,
    filterPriority,
    filterDate,
  ]);

  // =========================================================
  // TODAY
  // =========================================================

  const todaysTasks = tasks.filter((task) => task.date === today);

  const todaysCompleted = todaysTasks.filter(
    (task) => task.completed
  );

  const todaysRemaining = todaysTasks.filter(
    (task) => !task.completed
  );

  const todayProgress =
    todaysTasks.length === 0
      ? 0
      : Math.round(
          (todaysCompleted.length / todaysTasks.length) * 100
        );

  // =========================================================
  // DAILY GOAL
  // =========================================================

  const goalCompleted = todaysCompleted.length;

  const goalProgress =
    dailyGoal === 0
      ? 0
      : Math.min(
          100,
          Math.round((goalCompleted / dailyGoal) * 100)
        );

  const goalRemaining = Math.max(
    dailyGoal - goalCompleted,
    0
  );

  const saveDailyGoal = (event) => {
    event.preventDefault();

    const newGoal = Number(goalInput);

    if (!Number.isFinite(newGoal) || newGoal <= 0) {
      return;
    }

    setDailyGoal(Math.floor(newGoal));
    setGoalInput("");
    setShowGoalEditor(false);
  };

  // =========================================================
  // STREAK
  // =========================================================

  const completedDates = [
    ...new Set(
      tasks
        .filter((task) => task.completed)
        .map((task) => task.date)
    ),
  ];

  const calculateStreak = () => {
    if (completedDates.length === 0) {
      return 0;
    }

    const completedSet = new Set(completedDates);

    let streak = 0;
    let currentDate = today;

    while (completedSet.has(currentDate)) {
      streak++;
      currentDate = addDays(currentDate, -1);
    }

    return streak;
  };

  const streak = calculateStreak();

  // =========================================================
  // CATEGORY PROGRESS
  // =========================================================

  const categoryProgress = categories.map((cat) => {
    const categoryTasks = todaysTasks.filter(
      (task) => task.category === cat
    );

    const categoryCompleted = categoryTasks.filter(
      (task) => task.completed
    ).length;

    const progress =
      categoryTasks.length === 0
        ? 0
        : Math.round(
            (categoryCompleted / categoryTasks.length) * 100
          );

    return {
      name: cat,
      total: categoryTasks.length,
      completed: categoryCompleted,
      progress,
    };
  });

  // =========================================================
  // PLANS
  // =========================================================

  const plannedTasks = [...tasks]
    .filter((task) => task.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  const plannedDateGroups = [
    ...new Set(plannedTasks.map((task) => task.date)),
  ];

  const remainingPlans = [...tasks]
    .filter(
      (task) =>
        !task.completed &&
        task.date >= today
    )
    .sort((a, b) => a.date.localeCompare(b.date));

  const remainingDateGroups = [
    ...new Set(remainingPlans.map((task) => task.date)),
  ];

  const allCompletedTasks = [...tasks]
    .filter((task) => task.completed)
    .sort((a, b) => b.date.localeCompare(a.date));

  // =========================================================
  // SELECTED DATE
  // =========================================================

  const selectedDateTasks = tasks.filter(
    (task) => task.date === selectedDate
  );

  const selectedCompletedTasks = selectedDateTasks.filter(
    (task) => task.completed
  );

  // =========================================================
  // WEEKLY
  // =========================================================

  const getWeekStart = (dateString) => {
    const date = parseDate(dateString);

    const day = date.getDay();

    const difference = day === 0 ? -6 : 1 - day;

    date.setDate(date.getDate() + difference);

    return formatDate(date);
  };

  const currentWeekStart = addDays(
    getWeekStart(today),
    weekOffset * 7
  );

  const weekDays = Array.from(
    { length: 7 },
    (_, index) => addDays(currentWeekStart, index)
  );

  const weeklyData = weekDays.map((date) => {
    const dayTasks = tasks.filter(
      (task) => task.date === date
    );

    const completed = dayTasks.filter(
      (task) => task.completed
    ).length;

    const total = dayTasks.length;

    const remaining = total - completed;

    const progress =
      total === 0
        ? 0
        : Math.round((completed / total) * 100);

    return {
      date,
      tasks: dayTasks,
      total,
      completed,
      remaining,
      progress,
    };
  });

  const weeklyTotal = weeklyData.reduce(
    (sum, day) => sum + day.total,
    0
  );

  const weeklyCompleted = weeklyData.reduce(
    (sum, day) => sum + day.completed,
    0
  );

  const weeklyRemaining =
    weeklyTotal - weeklyCompleted;

  const weeklyProgress =
    weeklyTotal === 0
      ? 0
      : Math.round(
          (weeklyCompleted / weeklyTotal) * 100
        );

  const bestDay =
    weeklyData.length > 0
      ? weeklyData.reduce(
          (best, current) =>
            current.progress > best.progress
              ? current
              : best,
          weeklyData[0]
        )
      : null;

  const weekStartDate = parseDate(currentWeekStart);
  const weekEndDate = parseDate(weekDays[6]);

  const weekRange = `${weekStartDate.toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
    }
  )} - ${weekEndDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;

  const previousWeek = () => {
    setWeekOffset((previous) => previous - 1);
  };

  const nextWeek = () => {
    setWeekOffset((previous) => previous + 1);
  };

  const currentWeek = () => {
    setWeekOffset(0);
  };

  const openWeekDay = (dateString) => {
    setSelectedDate(dateString);
    setView("today");
  };

  // =========================================================
  // ANALYTICS
  // =========================================================

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const incompleteTasks =
    totalTasks - completedTasks;

  const overallProgress =
    totalTasks === 0
      ? 0
      : Math.round(
          (completedTasks / totalTasks) * 100
        );

  const highPriorityTasks = tasks.filter(
    (task) => (task.priority || "Medium") === "High"
  );

  const mediumPriorityTasks = tasks.filter(
    (task) => (task.priority || "Medium") === "Medium"
  );

  const lowPriorityTasks = tasks.filter(
    (task) => (task.priority || "Medium") === "Low"
  );

  const completedHighPriority =
    highPriorityTasks.filter(
      (task) => task.completed
    ).length;

  const completedMediumPriority =
    mediumPriorityTasks.filter(
      (task) => task.completed
    ).length;

  const completedLowPriority =
    lowPriorityTasks.filter(
      (task) => task.completed
    ).length;

  const completionRate = (list) => {
    if (list.length === 0) {
      return 0;
    }

    return Math.round(
      (list.filter((task) => task.completed).length /
        list.length) *
        100
    );
  };

  const analyticsCategories = categories.map((cat) => {
    const catTasks = tasks.filter(
      (task) => task.category === cat
    );

    const completed = catTasks.filter(
      (task) => task.completed
    ).length;

    return {
      name: cat,
      total: catTasks.length,
      completed,
      remaining: catTasks.length - completed,
      progress:
        catTasks.length === 0
          ? 0
          : Math.round(
              (completed / catTasks.length) * 100
            ),
    };
  });

  const last7Days = Array.from(
    { length: 7 },
    (_, index) =>
      addDays(today, -(6 - index))
  );

  const last7DaysData = last7Days.map((date) => {
    const dayTasks = tasks.filter(
      (task) => task.date === date
    );

    const completed = dayTasks.filter(
      (task) => task.completed
    ).length;

    return {
      date,
      total: dayTasks.length,
      completed,
      progress:
        dayTasks.length === 0
          ? 0
          : Math.round(
              (completed / dayTasks.length) * 100
            ),
    };
  });

  const busiestDay = last7DaysData.reduce(
    (best, current) =>
      current.total > best.total ? current : best,
    {
      date: today,
      total: 0,
      completed: 0,
      progress: 0,
    }
  );

  const mostSuccessfulCategory =
    analyticsCategories.reduce(
      (best, current) =>
        current.progress > best.progress
          ? current
          : best,
      analyticsCategories[0]
    );

  const analyticsAverage =
    last7DaysData.length === 0
      ? 0
      : Math.round(
          last7DaysData.reduce(
            (sum, day) => sum + day.progress,
            0
          ) / last7DaysData.length
        );

  // =========================================================
  // TASK RENDERER
  // =========================================================

  const renderTask = (task) => {
    if (editingTaskId === task.id) {
      return (
        <li
          className="task editing-task"
          key={task.id}
        >
          <form onSubmit={saveEditedTask}>
            <input
              type="text"
              value={editTitle}
              onChange={(event) =>
                setEditTitle(event.target.value)
              }
              className="edit-task-input"
              autoFocus
            />

            <select
              value={editCategory}
              onChange={(event) =>
                setEditCategory(event.target.value)
              }
              className="edit-task-select"
            >
              {categories.map((cat) => (
                <option
                  key={cat}
                  value={cat}
                >
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={editPriority}
              onChange={(event) =>
                setEditPriority(event.target.value)
              }
              className="edit-task-select"
            >
              {priorities.map((item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item} Priority
                </option>
              ))}
            </select>

            <input
              type="date"
              value={editDate}
              onChange={(event) =>
                setEditDate(event.target.value)
              }
              className="edit-task-date"
            />

            <input
              type="time"
              value={editReminder}
              onChange={(event) =>
                setEditReminder(event.target.value)
              }
              className="edit-task-date"
            />

            <div className="edit-task-buttons">
              <button
                type="submit"
                className="save-edit-button"
              >
                💾 Save
              </button>

              <button
                type="button"
                className="cancel-edit-button"
                onClick={cancelEditing}
              >
                ✕ Cancel
              </button>
            </div>
          </form>
        </li>
      );
    }

    return (
      <li
        className={`task priority-${(
          task.priority || "Medium"
        ).toLowerCase()}`}
        key={task.id}
      >
        <input
          type="checkbox"
          checked={task.completed}
          onChange={(event) =>
            toggleTask(task.id, event)
          }
        />

        <div
          className={`task-title ${
            task.completed ? "completed" : ""
          }`}
        >
          <span>{task.title}</span>

          <small>• {task.category}</small>

          <small>
            • {task.priority || "Medium"}
          </small>

          {task.reminder && (
            <small>
              • 🔔 {task.reminder}
            </small>
          )}
        </div>

        <button
          type="button"
          className="edit-button"
          onClick={(event) =>
            startEditingTask(task, event)
          }
        >
          ✏️
        </button>

        <button
          type="button"
          className="delete-button"
          onClick={(event) =>
            deleteTask(task.id, event)
          }
        >
          🗑️
        </button>
      </li>
    );
  };

  // =========================================================
  // SEARCH
  // =========================================================

  const renderSearchAndFilters = () => {
    return (
      <div className="card search-filter-card">
        <div className="section-header">
          <div>
            <span className="section-label">
              FIND YOUR TASKS
            </span>

            <h3>🔎 Search & Filter</h3>
          </div>

          <button
            type="button"
            className="clear-filter-button"
            onClick={clearFilters}
          >
            Clear
          </button>
        </div>

        <div className="search-filter-controls">
          <input
            type="text"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.target.value)
            }
            placeholder="Search tasks..."
            className="search-input"
          />

          <select
            value={filterCategory}
            onChange={(event) =>
              setFilterCategory(event.target.value)
            }
            className="filter-select"
          >
            <option value="All">
              All Categories
            </option>

            {categories.map((cat) => (
              <option
                key={cat}
                value={cat}
              >
                {cat}
              </option>
            ))}
          </select>

          <select
            value={filterPriority}
            onChange={(event) =>
              setFilterPriority(event.target.value)
            }
            className="filter-select"
          >
            <option value="All">
              All Priorities
            </option>

            {priorities.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item} Priority
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filterDate}
            onChange={(event) =>
              setFilterDate(event.target.value)
            }
            className="filter-date"
          />
        </div>

        <div className="filter-result">
          Showing <strong>{filteredTasks.length}</strong>{" "}
          of <strong>{tasks.length}</strong> tasks
        </div>

        {filteredTasks.length === 0 ? (
          <div className="no-search-results">
            🔍 No tasks match your search or filters.
          </div>
        ) : (
          <ul className="task-list search-task-list">
            {filteredTasks.map((task) =>
              renderTask(task)
            )}
          </ul>
        )}
      </div>
    );
  };

  // =========================================================
  // DASHBOARD
  // =========================================================

  const renderDashboard = () => {
    return (
      <>
        <h2>📊 Study Dashboard</h2>

        <div className="stats">
          <div
            className="stat-card clickable"
            onClick={() => setView("today")}
          >
            <span>📚</span>

            <h3>{todaysTasks.length}</h3>

            <p>Today's Tasks</p>
          </div>

          <div
            className="stat-card clickable"
            onClick={() => setView("completed")}
          >
            <span>✅</span>

            <h3>{todaysCompleted.length}</h3>

            <p>Completed</p>
          </div>

          <div
            className="stat-card clickable"
            onClick={() => setView("remaining")}
          >
            <span>⏳</span>

            <h3>{todaysRemaining.length}</h3>

            <p>Remaining</p>
          </div>

          <div className="stat-card">
            <span>📈</span>

            <h3>{todayProgress}%</h3>

            <p>Today's Progress</p>
          </div>
        </div>

        {/* ANALYTICS */}

        <div className="analytics-entry-card">
          <div>
            <span className="section-label">
              INSIGHTS
            </span>

            <h2>📊 Analytics & Statistics</h2>

            <p>
              Analyze your study performance,
              subjects, priorities and progress.
            </p>
          </div>

          <button
            type="button"
            className="analytics-entry-button"
            onClick={() => setView("analytics")}
          >
            View Analytics →
          </button>
        </div>

        {/* DAILY GOAL */}

        <div className="daily-goal-card">
          <div className="daily-goal-header">
            <div>
              <div className="daily-goal-label">
                TODAY'S TARGET
              </div>

              <h2 className="daily-goal-title">
                🎯 Daily Goal
              </h2>

              <p className="daily-goal-description">
                Complete {dailyGoal} topics today
              </p>
            </div>

            <button
              type="button"
              className="daily-goal-edit"
              onClick={() => {
                setGoalInput(dailyGoal.toString());

                setShowGoalEditor(
                  (previous) => !previous
                );
              }}
            >
              ⚙️ Edit
            </button>
          </div>

          {showGoalEditor && (
            <form
              className="daily-goal-editor"
              onSubmit={saveDailyGoal}
            >
              <input
                type="number"
                min="1"
                value={goalInput}
                onChange={(event) =>
                  setGoalInput(event.target.value)
                }
                className="daily-goal-input"
                placeholder="Topics per day"
              />

              <button
                type="submit"
                className="daily-goal-save"
              >
                Save
              </button>
            </form>
          )}

          <div className="daily-goal-body">
            <div
              className={`daily-goal-circle ${
                goalProgress >= 100
                  ? "goal-complete"
                  : ""
              }`}
              style={{
                "--goal-progress": `${goalProgress}%`,
              }}
            >
              <div className="daily-goal-circle-content">
                <strong className="daily-goal-percent">
                  {goalProgress}%
                </strong>

                <span className="daily-goal-small">
                  goal
                </span>
              </div>
            </div>

            <div className="daily-goal-info">
              <div className="daily-goal-count">
                {goalCompleted} / {dailyGoal}
              </div>

              <div className="daily-goal-remaining">
                {goalRemaining > 0
                  ? `${goalRemaining} topics left`
                  : "Daily goal completed! 🎉"}
              </div>

              <div className="daily-goal-progress">
                <div
                  className="daily-goal-progress-fill"
                  style={{
                    width: `${goalProgress}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="daily-goal-message">
            {goalProgress >= 100
              ? "🏆 Amazing! You completed today's goal!"
              : goalProgress >= 75
              ? "🔥 Almost there! Keep going!"
              : goalProgress >= 50
              ? "🚀 Great progress! Keep the momentum!"
              : goalProgress > 0
              ? "🌱 Good start! Keep building momentum!"
              : "💪 Start your first topic today!"}
          </div>

          <div className="daily-goal-streak">
            <div className="daily-goal-streak-icon">
              🔥
            </div>

            <div>
              <strong>
                {streak}{" "}
                {streak === 1 ? "Day" : "Days"} Streak
              </strong>

              <p>
                {streak === 0
                  ? "Complete a task today to start your streak."
                  : "Keep the streak alive! 🔥"}
              </p>
            </div>
          </div>
        </div>

        {/* REMINDERS */}

        <div className="card reminder-card">
          <div className="section-header">
            <div>
              <span className="section-label">
                PRODUCTIVITY
              </span>

              <h3>🔔 Study Reminders</h3>
            </div>

            <button
              type="button"
              className="add-button"
              onClick={enableNotifications}
            >
              {notificationsEnabled
                ? "🔔 Enabled"
                : "Enable"}
            </button>
          </div>

          <p>
            Get a browser notification when a task
            reminder time arrives.
          </p>

          <div className="reminder-summary">
            <span>
              🔔{" "}
              {
                tasks.filter(
                  (task) =>
                    task.reminder &&
                    !task.completed
                ).length
              }{" "}
              active reminders
            </span>
          </div>
        </div>

        {/* SUBJECT PROGRESS */}

        <h3 className="category-heading">
          Subject Progress
        </h3>

        <div className="category-progress">
          {categoryProgress.map((cat) => (
            <div
              className="category-row"
              key={cat.name}
            >
              <span className="category-name">
                {cat.name}
              </span>

              <progress
                value={cat.progress}
                max="100"
              />

              <span>{cat.progress}%</span>
            </div>
          ))}
        </div>

        {/* WEEKLY */}

        <div
          className="weekly-dashboard-card clickable"
          onClick={() => setView("weekly")}
        >
          <div className="weekly-dashboard-icon">
            📊
          </div>

          <div className="weekly-dashboard-content">
            <div className="weekly-dashboard-heading">
              <div>
                <span className="weekly-dashboard-label">
                  THIS WEEK
                </span>

                <h2>Weekly Progress</h2>
              </div>

              <span className="weekly-dashboard-arrow">
                →
              </span>
            </div>

            <p>
              {weeklyCompleted} of {weeklyTotal} tasks
              completed this week
            </p>

            <div className="weekly-dashboard-bar">
              <div
                className="weekly-dashboard-fill"
                style={{
                  width: `${weeklyProgress}%`,
                }}
              />
            </div>

            <div className="weekly-dashboard-bottom">
              <span>
                {weeklyProgress}% complete
              </span>

              <span>
                View Weekly Progress
              </span>
            </div>
          </div>
        </div>

        {/* ADD TASK */}

        <div className="card">
          <h2>➕ Add Study Topic</h2>

          <form
            className="input-area"
            onSubmit={addTask}
          >
            <input
              type="text"
              value={input}
              onChange={(event) =>
                setInput(event.target.value)
              }
              placeholder="Enter topic..."
            />

            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
            >
              {categories.map((cat) => (
                <option
                  key={cat}
                  value={cat}
                >
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value)
              }
            >
              {priorities.map((item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item} Priority
                </option>
              ))}
            </select>

            <input
              type="date"
              value={taskDate}
              onChange={(event) =>
                setTaskDate(event.target.value)
              }
            />

            <input
              type="time"
              value={taskReminder}
              onChange={(event) =>
                setTaskReminder(event.target.value)
              }
              title="Reminder time"
            />

            <button
              type="submit"
              className="add-button"
            >
              Add
            </button>
          </form>

          <p className="reminder-help">
            💡 Set a time to receive a browser
            reminder for this task.
          </p>

          <div className="progress-section">
            <h3>Today's Progress</h3>

            <progress
              value={todayProgress}
              max="100"
            />

            <p>
              {todaysCompleted.length} of{" "}
              {todaysTasks.length} completed
            </p>
          </div>
        </div>

        {renderSearchAndFilters()}
      </>
    );
  };

  // =========================================================
  // ANALYTICS PAGE
  // =========================================================

  const renderAnalytics = () => {
    return (
      <>
        <button
          type="button"
          className="back-button"
          onClick={() => setView("dashboard")}
        >
          ← Dashboard
        </button>

        <div className="analytics-header">
          <span className="section-label">
            PERFORMANCE CENTER
          </span>

          <h2>📊 Analytics & Statistics</h2>

          <p>
            Understand your study habits and track
            your overall performance.
          </p>
        </div>

        {/* OVERALL STATISTICS */}

        <div className="analytics-stat-grid">
          <div className="analytics-stat-card">
            <span>📚</span>

            <strong>{totalTasks}</strong>

            <p>Total Tasks</p>
          </div>

          <div className="analytics-stat-card">
            <span>✅</span>

            <strong>{completedTasks}</strong>

            <p>Completed</p>
          </div>

          <div className="analytics-stat-card">
            <span>⏳</span>

            <strong>{incompleteTasks}</strong>

            <p>Remaining</p>
          </div>

          <div className="analytics-stat-card">
            <span>📈</span>

            <strong>{overallProgress}%</strong>

            <p>Overall Progress</p>
          </div>
        </div>

        {/* OVERALL PROGRESS */}

        <div className="card analytics-overall-card">
          <div className="analytics-card-heading">
            <div>
              <span className="section-label">
                OVERALL PERFORMANCE
              </span>

              <h3>🎯 Completion Rate</h3>
            </div>

            <strong>{overallProgress}%</strong>
          </div>

          <div className="analytics-large-bar">
            <div
              className="analytics-large-fill"
              style={{
                width: `${overallProgress}%`,
              }}
            />
          </div>

          <p>
            You have completed{" "}
            <strong>{completedTasks}</strong> out of{" "}
            <strong>{totalTasks}</strong> total tasks.
          </p>
        </div>

        {/* PRIORITY ANALYSIS */}

        <div className="card">
          <div className="analytics-card-heading">
            <div>
              <span className="section-label">
                PRIORITY
              </span>

              <h3>⚡ Priority Statistics</h3>
            </div>
          </div>

          <div className="priority-analytics">
            <div className="priority-analytics-row high">
              <div className="priority-title">
                <span>🔴</span>
                <strong>High Priority</strong>
              </div>

              <div className="priority-number">
                {completedHighPriority}/
                {highPriorityTasks.length}
              </div>

              <div className="priority-bar">
                <div
                  style={{
                    width: `${completionRate(
                      highPriorityTasks
                    )}%`,
                  }}
                />
              </div>

              <span>
                {completionRate(highPriorityTasks)}%
              </span>
            </div>

            <div className="priority-analytics-row medium">
              <div className="priority-title">
                <span>🟡</span>
                <strong>Medium Priority</strong>
              </div>

              <div className="priority-number">
                {completedMediumPriority}/
                {mediumPriorityTasks.length}
              </div>

              <div className="priority-bar">
                <div
                  style={{
                    width: `${completionRate(
                      mediumPriorityTasks
                    )}%`,
                  }}
                />
              </div>

              <span>
                {completionRate(
                  mediumPriorityTasks
                )}
                %
              </span>
            </div>

            <div className="priority-analytics-row low">
              <div className="priority-title">
                <span>🟢</span>
                <strong>Low Priority</strong>
              </div>

              <div className="priority-number">
                {completedLowPriority}/
                {lowPriorityTasks.length}
              </div>

              <div className="priority-bar">
                <div
                  style={{
                    width: `${completionRate(
                      lowPriorityTasks
                    )}%`,
                  }}
                />
              </div>

              <span>
                {completionRate(lowPriorityTasks)}%
              </span>
            </div>
          </div>
        </div>

        {/* SUBJECT ANALYTICS */}

        <div className="card">
          <div className="analytics-card-heading">
            <div>
              <span className="section-label">
                SUBJECT PERFORMANCE
              </span>

              <h3>📚 Subject Statistics</h3>
            </div>
          </div>

          <div className="analytics-subject-list">
            {analyticsCategories.map((item) => (
              <div
                className="analytics-subject"
                key={item.name}
              >
                <div className="analytics-subject-top">
                  <strong>{item.name}</strong>

                  <span>
                    {item.completed}/{item.total}
                  </span>
                </div>

                <div className="analytics-subject-bar">
                  <div
                    style={{
                      width: `${item.progress}%`,
                    }}
                  />
                </div>

                <div className="analytics-subject-bottom">
                  <span>
                    {item.progress}% complete
                  </span>

                  <span>
                    {item.remaining} remaining
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* LAST 7 DAYS */}

        <div className="card">
          <div className="analytics-card-heading">
            <div>
              <span className="section-label">
                RECENT ACTIVITY
              </span>

              <h3>📅 Last 7 Days</h3>
            </div>

            <strong>{analyticsAverage}%</strong>
          </div>

          <div className="seven-day-chart">
            {last7DaysData.map((day) => (
              <div
                className="seven-day-column"
                key={day.date}
              >
                <div className="seven-day-value">
                  {day.progress}%
                </div>

                <div className="seven-day-bar-container">
                  <div
                    className="seven-day-bar"
                    style={{
                      height: `${Math.max(
                        day.progress,
                        4
                      )}%`,
                    }}
                  />
                </div>

                <strong>
                  {getShortDay(day.date)}
                </strong>

                <small>
                  {day.completed}/{day.total}
                </small>
              </div>
            ))}
          </div>
        </div>

        {/* INSIGHTS */}

        <div className="analytics-insights">
          <div className="analytics-insight-card">
            <span>🔥</span>

            <div>
              <small>CURRENT STREAK</small>

              <strong>{streak} days</strong>

              <p>
                {streak > 0
                  ? "Keep your streak alive!"
                  : "Complete a task today to start."}
              </p>
            </div>
          </div>

          <div className="analytics-insight-card">
            <span>🏆</span>

            <div>
              <small>BEST SUBJECT</small>

              <strong>
                {mostSuccessfulCategory
                  ? mostSuccessfulCategory.name
                  : "—"}
              </strong>

              <p>
                {mostSuccessfulCategory
                  ? `${mostSuccessfulCategory.progress}% completion`
                  : "No data yet"}
              </p>
            </div>
          </div>

          <div className="analytics-insight-card">
            <span>📅</span>

            <div>
              <small>BUSIEST DAY</small>

              <strong>
                {busiestDay.total > 0
                  ? getShortDate(busiestDay.date)
                  : "—"}
              </strong>

              <p>
                {busiestDay.total} tasks planned
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="analytics-weekly-button"
          onClick={() => setView("weekly")}
        >
          📊 Open Detailed Weekly Progress →
        </button>
      </>
    );
  };

  // =========================================================
  // TODAY VIEW
  // =========================================================

  const renderToday = () => {
    const dayProgress =
      selectedDateTasks.length === 0
        ? 0
        : Math.round(
            (selectedCompletedTasks.length /
              selectedDateTasks.length) *
              100
          );

    return (
      <>
        <button
          type="button"
          className="back-button"
          onClick={() => setView("dashboard")}
        >
          ← Dashboard
        </button>

        <div className="date-navigation">
          <button
            type="button"
            onClick={previousDay}
          >
            ←
          </button>

          <div className="selected-date">
            {formatDisplayDate(selectedDate)}
          </div>

          <button
            type="button"
            onClick={nextDay}
          >
            →
          </button>
        </div>

        <button
          type="button"
          className="today-button"
          onClick={() => setSelectedDate(today)}
        >
          📅 Go to Today
        </button>

        <h2>
          {selectedDate === today
            ? "📚 Today's Tasks"
            : "📚 Study Tasks"}
        </h2>

        <div className="progress-section">
          <h3>Day Progress</h3>

          <progress
            value={dayProgress}
            max="100"
          />

          <p>
            {selectedCompletedTasks.length} of{" "}
            {selectedDateTasks.length} completed
          </p>
        </div>

        {selectedDateTasks.length === 0 ? (
          <div className="no-tasks">
            No tasks planned for this day.
          </div>
        ) : (
          <ul className="task-list">
            {selectedDateTasks.map((task) =>
              renderTask(task)
            )}
          </ul>
        )}
      </>
    );
  };

  // =========================================================
  // STUDY PLANS
  // =========================================================

  const renderStudyPlans = () => {
    return (
      <>
        <button
          type="button"
          className="back-button"
          onClick={() => setView("dashboard")}
        >
          ← Dashboard
        </button>

        <h2>📅 Study Plans</h2>

        {plannedDateGroups.length === 0 ? (
          <div className="no-tasks">
            No study plans available.
          </div>
        ) : (
          <div className="planned-days">
            {plannedDateGroups.map((date) => {
              const dayTasks = plannedTasks.filter(
                (task) => task.date === date
              );

              const completed = dayTasks.filter(
                (task) => task.completed
              ).length;

              return (
                <div
                  className="planned-day"
                  key={date}
                  onClick={() => {
                    setSelectedDate(date);
                    setView("plan-day");
                  }}
                >
                  <div className="planned-day-header">
                    <strong>
                      📅 {formatDisplayDate(date)}
                    </strong>

                    <span>
                      {completed}/{dayTasks.length}{" "}
                      completed
                    </span>
                  </div>

                  <div className="planned-tasks">
                    {dayTasks.map((task) => (
                      <div
                        className={`planned-task ${
                          task.completed
                            ? "completed"
                            : ""
                        }`}
                        key={task.id}
                      >
                        <span>
                          {task.completed
                            ? "✅"
                            : "📌"}{" "}
                          {task.title}
                        </span>

                        <small>
                          {task.category} •{" "}
                          {task.priority}
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </>
    );
  };

  // =========================================================
  // REMAINING PLANS
  // =========================================================

  const renderRemainingPlans = () => {
    return (
      <>
        <button
          type="button"
          className="back-button"
          onClick={() => setView("dashboard")}
        >
          ← Dashboard
        </button>

        <h2>⏳ Remaining Plans</h2>

        {remainingPlans.length === 0 ? (
          <div className="no-tasks">
            🎉 No remaining plans!
            <br />
            You're all caught up.
          </div>
        ) : (
          <div className="remaining-days">
            {remainingDateGroups.map((date) => {
              const dayTasks =
                remainingPlans.filter(
                  (task) => task.date === date
                );

              return (
                <div
                  className="remaining-day"
                  key={date}
                  onClick={() => {
                    setSelectedDate(date);
                    setView("plan-day");
                  }}
                >
                  <div className="remaining-day-header">
                    <strong>
                      📅 {formatDisplayDate(date)}
                    </strong>

                    <span>
                      {dayTasks.length} remaining
                    </span>
                  </div>

                  <div className="remaining-task-list">
                    {dayTasks.map((task) => (
                      <div
                        className="remaining-task"
                        key={task.id}
                      >
                        <span>
                          📌 {task.title}
                        </span>

                        <small>
                          {task.category} •{" "}
                          {task.priority}
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </>
    );
  };

  // =========================================================
  // COMPLETED
  // =========================================================

  const renderCompletedTasks = () => {
    return (
      <>
        <button
          type="button"
          className="back-button"
          onClick={() => setView("dashboard")}
        >
          ← Dashboard
        </button>

        <h2>🏆 Completed Tasks</h2>

        {allCompletedTasks.length === 0 ? (
          <div className="no-tasks">
            No completed tasks yet.
            <br />
            Start studying! 🚀
          </div>
        ) : (
          <ul className="task-list">
            {allCompletedTasks.map((task) =>
              renderTask(task)
            )}
          </ul>
        )}
      </>
    );
  };

  // =========================================================
  // PLAN DAY
  // =========================================================

  const renderPlanDay = () => {
    const dayTasks = tasks.filter(
      (task) => task.date === selectedDate
    );

    return (
      <div className="card">
        <button
          type="button"
          className="back-button"
          onClick={() => setView("plans")}
        >
          ← Study Plans
        </button>

        <h2>
          📅 {formatDisplayDate(selectedDate)}
        </h2>

        {dayTasks.length === 0 ? (
          <div className="no-tasks">
            No tasks for this day.
          </div>
        ) : (
          <ul className="task-list">
            {dayTasks.map((task) =>
              renderTask(task)
            )}
          </ul>
        )}
      </div>
    );
  };

  // =========================================================
  // WEEKLY PAGE
  // =========================================================

  const renderWeeklyProgress = () => {
    return (
      <>
        <button
          type="button"
          className="back-button"
          onClick={() => setView("dashboard")}
        >
          ← Dashboard
        </button>

        <div className="weekly-header">
          <span className="weekly-label">
            YOUR WEEK AT A GLANCE
          </span>

          <h2>📊 Weekly Progress</h2>

          <p>
            Track your study progress from Monday
            to Sunday.
          </p>
        </div>

        <div className="weekly-navigation">
          <button
            type="button"
            onClick={previousWeek}
          >
            ← Previous
          </button>

          <strong>{weekRange}</strong>

          <button
            type="button"
            onClick={nextWeek}
          >
            Next →
          </button>
        </div>

        <button
          type="button"
          className="today-button"
          onClick={currentWeek}
        >
          📅 Current Week
        </button>

        <div className="weekly-stats">
          <div className="weekly-stat">
            <span>📚</span>
            <strong>{weeklyTotal}</strong>
            <p>Total Tasks</p>
          </div>

          <div className="weekly-stat">
            <span>✅</span>
            <strong>{weeklyCompleted}</strong>
            <p>Completed</p>
          </div>

          <div className="weekly-stat">
            <span>⏳</span>
            <strong>{weeklyRemaining}</strong>
            <p>Remaining</p>
          </div>

          <div className="weekly-stat">
            <span>📈</span>
            <strong>{weeklyProgress}%</strong>
            <p>Progress</p>
          </div>
        </div>

        <div className="weekly-overall">
          <div className="weekly-overall-header">
            <strong>Weekly Completion</strong>

            <span>
              {weeklyCompleted} / {weeklyTotal}
            </span>
          </div>

          <div className="weekly-overall-bar">
            <div
              className="weekly-overall-fill"
              style={{
                width: `${weeklyProgress}%`,
              }}
            />
          </div>

          <p className="weekly-overall-message">
            {weeklyTotal === 0
              ? "No tasks planned for this week yet. 📚"
              : weeklyProgress === 100
              ? "🏆 Perfect week! You completed everything!"
              : weeklyProgress >= 80
              ? "🔥 Excellent week! You're almost perfect!"
              : weeklyProgress >= 60
              ? "🚀 Great work! Keep pushing!"
              : weeklyProgress >= 30
              ? "💪 You're making progress. Keep going!"
              : "🌱 Every completed topic counts. Start strong!"}
          </p>
        </div>

        <h3 className="weekly-days-title">
          📅 Daily Breakdown
        </h3>

        <div className="weekly-days">
          {weeklyData.map((day) => {
            const isToday = day.date === today;

            return (
              <div
                className={`weekly-day ${
                  isToday ? "today" : ""
                }`}
                key={day.date}
                onClick={() =>
                  openWeekDay(day.date)
                }
              >
                <div className="weekly-day-top">
                  <div>
                    <strong>
                      {getShortDay(day.date)}
                    </strong>

                    <small>
                      {getShortDate(day.date)}
                    </small>
                  </div>

                  {isToday && (
                    <span className="today-badge">
                      TODAY
                    </span>
                  )}
                </div>

                <div className="weekly-day-progress">
                  <div
                    className="weekly-day-fill"
                    style={{
                      width: `${day.progress}%`,
                    }}
                  />
                </div>

                <div className="weekly-day-bottom">
                  <strong>{day.progress}%</strong>

                  <span>
                    {day.completed}/{day.total}
                  </span>
                </div>

                {day.total === 0 && (
                  <span className="weekly-no-task">
                    No tasks
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {bestDay && weeklyTotal > 0 && (
          <div className="best-day-card">
            <div className="best-day-icon">
              🏆
            </div>

            <div>
              <h3>Best Day</h3>

              <p>
                {getShortDay(bestDay.date)} —{" "}
                {bestDay.progress}% completed
              </p>
            </div>
          </div>
        )}
      </>
    );
  };

  // =========================================================
  // DATE NAVIGATION
  // =========================================================

  const previousDay = () => {
    setSelectedDate(
      addDays(selectedDate, -1)
    );
  };

  const nextDay = () => {
    setSelectedDate(
      addDays(selectedDate, 1)
    );
  };

  // =========================================================
  // MAIN RENDER
  // =========================================================

  return (
    <>
      <div className="theme-control">
        <button
          type="button"
          className="theme-button"
          onClick={() =>
            setShowThemes(
              (previous) => !previous
            )
          }
        >
          🎨 Theme
        </button>

        {showThemes && (
          <div className="theme-menu">
            <div className="theme-menu-title">
              Choose Theme
            </div>

            {themes.map((item) => (
              <button
                type="button"
                className={`theme-option ${
                  theme === item.id
                    ? "active"
                    : ""
                }`}
                key={item.id}
                onClick={() => {
                  setTheme(item.id);
                  setShowThemes(false);
                }}
              >
                <span>{item.icon}</span>

                <span>{item.name}</span>

                {theme === item.id && (
                  <span className="theme-check">
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="container">
        <h1>📚 Study CheckList</h1>

        <p className="subtitle">
          Organize your daily learning
        </p>

        {view === "dashboard" &&
          renderDashboard()}

        {view === "analytics" &&
          renderAnalytics()}

        {view === "today" &&
          renderToday()}

        {view === "plans" &&
          renderStudyPlans()}

        {view === "remaining" &&
          renderRemainingPlans()}

        {view === "completed" &&
          renderCompletedTasks()}

        {view === "plan-day" &&
          renderPlanDay()}

        {view === "weekly" &&
          renderWeeklyProgress()}
      </div>
    </>
  );
}

export default App;