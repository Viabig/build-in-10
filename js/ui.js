// Calendar rendering and reliable pointer-based drag mechanics.
const TimetableUI = (() => {
  const calendar = document.getElementById("calendar"),
    count = document.getElementById("block-count");

  const HALF_HOUR_COLS = 26;

  function render(list, onSlot, onEdit, onMove) {
    calendar.innerHTML = "";

    // Corner label
    const corner = document.createElement("div");
    corner.className = "corner";
    corner.textContent = "DAY / TIME";
    calendar.appendChild(corner);

    // Hour headers
    for (let hour = 7; hour <= 19; hour++) {
      const h = document.createElement("div");
      h.className = "time-head";
      h.style.gridColumn = `${2 + (hour - 7) * 2} / span 2`;
      h.textContent = `${hour % 12 || 12}${hour >= 12 ? "p" : "a"}`;
      calendar.appendChild(h);
    }

    // Day rows and slots
    for (let day = 0; day < 7; day++) {
      const label = document.createElement("div");
      label.className = `day-label ${day > 4 ? "weekend" : ""}`;
      label.style.gridRow = `${day + 2}`;
      label.textContent = Timetable.DAYS[day];
      calendar.appendChild(label);

      for (let slot = 0; slot < HALF_HOUR_COLS; slot++) {
        const cell = document.createElement("div");
        cell.className = `slot ${slot % 2 === 0 ? "hour-start" : ""} ${slot === HALF_HOUR_COLS - 1 ? "row-end" : ""}`;
        cell.style.gridRow = `${day + 2}`;
        cell.style.gridColumn = `${slot + 2}`;
        cell.dataset.day = day;
        cell.dataset.start = Timetable.START + slot * Timetable.SLOT;
        cell.addEventListener("click", () =>
          onSlot(day, Timetable.START + slot * Timetable.SLOT)
        );
        calendar.appendChild(cell);
      }
    }

    // Activity blocks
    list.forEach((a, i) => {
      const block = document.createElement("article");
      block.className = "activity";
      if (Timetable.conflicts(a, list).length) block.classList.add("conflict");

      const startSlot = (a.start - Timetable.START) / Timetable.SLOT,
        durationSlots = (a.end - a.start) / Timetable.SLOT;

      block.style.gridRow = `${a.day + 2}`;
      block.style.gridColumn = `${2 + startSlot} / span ${durationSlots}`;
      block.style.background = Timetable.color(i);
      block.dataset.id = a.id;
      block.title = "Drag horizontally to change time, vertically to change day";

      const name = document.createElement("span");
      name.className = "activity-name";
      name.textContent = a.name;
      block.appendChild(name);

      const time = document.createElement("span");
      time.className = "activity-time";
      time.textContent = `${Timetable.format(a.start)}–${Timetable.format(a.end)}`;
      block.appendChild(time);

      const edit = document.createElement("button");
      edit.className = "delete-chip";
      edit.type = "button";
      edit.title = "Edit block";
      edit.setAttribute("aria-label", `Edit ${a.name}`);
      edit.textContent = "✎";
      edit.addEventListener("click", (e) => {
        e.stopPropagation();
        onEdit(a.id);
      });
      block.appendChild(edit);

      block.addEventListener("dblclick", () => onEdit(a.id));

      block.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".delete-chip")) return;

        e.preventDefault();
        e.stopPropagation();

        const originX = e.clientX,
          originY = e.clientY,
          origDay = a.day,
          origStart = a.start,
          durationM = a.end - a.start;

        const halfHourWidth = calendar
          .querySelector(".slot")
          .getBoundingClientRect().width;
        const dayHeight = calendar
          .querySelector(".day-label")
          .getBoundingClientRect().height;

        let moved = false;

        block.classList.add("dragging");

        try {
          block.setPointerCapture(e.pointerId);
        } catch (_) {}

        const move = (ev) => {
          const dx = ev.clientX - originX,
            dy = ev.clientY - originY;

          if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
          if (!moved) return;

          const timeDelta = Math.round(dx / halfHourWidth) * Timetable.SLOT;
          const dayDelta = Math.round(dy / dayHeight);
          const newDay = Math.max(0, Math.min(6, origDay + dayDelta));
          const newStart = Math.max(
            Timetable.START,
            Math.min(Timetable.END - durationM, origStart + timeDelta)
          );

          block.style.gridRow = `${newDay + 2}`;
          block.style.gridColumn = `${2 + (newStart - Timetable.START) / Timetable.SLOT} / span ${durationM / Timetable.SLOT}`;
          block.dataset.previewDay = newDay;
          block.dataset.previewStart = newStart;
        };

        const finish = () => {
          block.classList.remove("dragging");
          block.removeEventListener("pointermove", move);
          block.removeEventListener("pointerup", finish);
          block.removeEventListener("pointercancel", finish);

          if (moved) {
            const newDay = Number(block.dataset.previewDay),
              newStart = Number(block.dataset.previewStart);
            delete block.dataset.previewDay;
            delete block.dataset.previewStart;
            onMove(a.id, newDay, newStart);
          } else {
            block.style.gridRow = `${a.day + 2}`;
            block.style.gridColumn = `${2 + (a.start - Timetable.START) / Timetable.SLOT} / span ${(a.end - a.start) / Timetable.SLOT}`;
          }
        };

        block.addEventListener("pointermove", move);
        block.addEventListener("pointerup", finish);
        block.addEventListener("pointercancel", finish);
      });

      calendar.appendChild(block);
    });

    count.textContent = `${list.length} ${list.length === 1 ? "block" : "blocks"}`;
  }

  return { render };
})();