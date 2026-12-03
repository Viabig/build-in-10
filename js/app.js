// Session state, modal form and calendar interactions.
(() => {
  let activities = [],
    nextId = 1,
    editingId = null;

  const dialog = document.getElementById("activity-dialog"),
    form = document.getElementById("activity-form"),
    name = document.getElementById("activity-name"),
    day = document.getElementById("activity-day"),
    start = document.getElementById("activity-start"),
    end = document.getElementById("activity-end"),
    error = document.getElementById("dialog-error"),
    deleteBtn = document.getElementById("delete-button");

  function openEditor(d, s, id = null) {
    editingId = id;
    const a = id ? activities.find((x) => x.id === id) : null;

    document.getElementById("dialog-title").textContent = a
      ? "Edit your block"
      : "Add a block";
    document.getElementById("save-button").textContent = a
      ? "Save changes ↗"
      : "Place block ↗";
    deleteBtn.style.display = a ? "block" : "none";

    name.value = a ? a.name : "";
    day.value = String(a ? a.day : d);
    start.value = Timetable.toInput(a ? a.start : s);
    end.value = Timetable.toInput(a ? a.end : Math.min(s + 60, Timetable.END));

    error.textContent = "";
    dialog.showModal();
    name.focus();
  }

  function render() {
    TimetableUI.render(
      activities,
      (d, s) => openEditor(d, s),
      (id) => openEditor(0, Timetable.START, id),
      moveActivity
    );
  }

  function dayLoad(dayIndex) {
    return activities
      .filter((item) => item.day === dayIndex)
      .reduce((total, item) => total + (item.end - item.start), 0);
  }

  function feedbackFor(activity, hasConflict, action) {
    if (hasConflict) return "Oops, puzzle pieces overlap!";

    const load = dayLoad(activity.day);
    if (load >= 360) return "Big day alert — that's a packed schedule!";

    return action === "added"
      ? "Nice fit. Block placed!"
      : action === "moved"
        ? "Nice fit. Block moved!"
        : "Changes saved. Looking good!";
  }

  function moveActivity(id, d, s) {
    const a = activities.find((x) => x.id === id);
    if (!a) return;

    const duration = a.end - a.start;
    a.day = d;
    a.start = s;
    a.end = s + duration;

    render();

    const clashes = Timetable.conflicts(a, activities);
    toast(feedbackFor(a, clashes.length > 0, "moved"));
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(el._timer);
    el._timer = setTimeout(() => (el.style.display = "none"), 2300);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const a = {
      id: editingId || nextId++,
      name: name.value.trim(),
      day: Number(day.value),
      start: Timetable.toMinutes(start.value),
      end: Timetable.toMinutes(end.value),
    };

    if (!Timetable.valid(a)) {
      error.textContent =
        "Use 30-minute steps, between 7am and 8pm. End must be after start.";
      return;
    }

    const action = editingId ? "edited" : "added";

    if (editingId) {
      activities = activities.map((x) => (x.id === editingId ? a : x));
    } else activities.push(a);

    dialog.close();
    render();

    const clash = Timetable.conflicts(a, activities);
    toast(feedbackFor(a, clash.length > 0, action));
  });

  function close() {
    dialog.close();
  }

  document.getElementById("close-dialog").addEventListener("click", close);
  document.getElementById("cancel-button").addEventListener("click", close);

  deleteBtn.addEventListener("click", () => {
    if (editingId) {
      activities = activities.filter((a) => a.id !== editingId);
      dialog.close();
      render();
      toast("Block removed. Room to breathe.");
    }
  });

  const clearDialog = document.getElementById("clear-dialog");

  function closeClearDialog() {
    if (clearDialog.open) clearDialog.close();
  }

  document.getElementById("clear-button").addEventListener("click", () => {
    if (!activities.length) {
      toast("Your week is already clear.");
      return;
    }
    clearDialog.showModal();
  });

  document
    .getElementById("close-clear-dialog")
    .addEventListener("click", closeClearDialog);
  document
    .getElementById("keep-week")
    .addEventListener("click", closeClearDialog);

  document.getElementById("confirm-clear").addEventListener("click", () => {
    activities = [];
    render();
    closeClearDialog();
    toast("Fresh week. Fresh start.");
  });

  render();
})();