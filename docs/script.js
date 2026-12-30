// To Do List - browser version.
// Replaces the Express routes (/add, /edit, /delete) and the database with data saved in this browser.

const LIST_TITLE = "Today"; // the heading (was listTitle)
const STORAGE_KEY = "todoList";

const box = document.getElementById("list-box");
const addForm = document.getElementById("add-form");
const newItemInput = document.getElementById("new-item");
document.getElementById("list-title").textContent = LIST_TITLE;

// ---------- saved data ----------
let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) return parsed;
    }
  } catch (err) {
    console.error(err);
  }
  return { items: [], nextId: 1 };
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error(err);
  }
}

// ---------- drawing the list ----------
function makeIcon(src, alt) {
  const img = document.createElement("img");
  img.className = "icon";
  img.src = src;
  img.alt = alt;
  return img;
}

function buildItem(item) {
  const row = document.createElement("div");
  row.className = "item";
  row.dataset.item = item.id;

  // Checkbox = delete
  const deleteForm = document.createElement("form");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.name = "deleteItemId";
  checkbox.value = item.id;
  checkbox.addEventListener("change", () => {
    state.items = state.items.filter((i) => i.id !== item.id);
    save();
    render();
  });
  deleteForm.append(checkbox);

  // The title
  const title = document.createElement("p");
  title.id = "title" + item.id;
  title.textContent = item.title;

  // Hidden edit form (shown by the pencil button)
  const editForm = document.createElement("form");
  editForm.className = "edit";

  const input = document.createElement("input");
  input.id = "input" + item.id;
  input.type = "text";
  input.name = "updatedItemTitle";
  input.value = item.title;
  input.autocomplete = "off";
  input.hidden = true;

  const done = document.createElement("button");
  done.id = "done" + item.id;
  done.className = "edit";
  done.type = "submit";
  done.hidden = true;
  done.append(makeIcon("assets/icons/check-solid.svg", "tick image"));

  editForm.append(input, done);
  editForm.addEventListener("submit", (e) => {
    e.preventDefault(); // stops the form from posting to /edit
    const newTitle = input.value.trim();
    if (newTitle) {
      item.title = newTitle;
      save();
    }
    render();
  });

  // Pencil button
  const edit = document.createElement("button");
  edit.id = "edit" + item.id;
  edit.className = "edit";
  edit.type = "button";
  edit.append(makeIcon("assets/icons/pencil-solid.svg", "pencil image"));
  edit.addEventListener("click", () => {
    title.hidden = true;
    edit.hidden = true;
    done.hidden = false;
    input.hidden = false;
    input.focus();
  });

  row.append(deleteForm, title, editForm, edit);
  return row;
}

function render() {
  box.querySelectorAll(".item[data-item]").forEach((el) => el.remove());
  state.items.forEach((item) => box.insertBefore(buildItem(item), addForm));
}

// ---------- adding an item ----------
addForm.addEventListener("submit", (e) => {
  e.preventDefault(); // stops the form from posting to /add
  const title = newItemInput.value.trim();
  if (!title) return;

  state.items.push({ id: state.nextId, title });
  state.nextId += 1;
  newItemInput.value = "";
  save();
  render();
  newItemInput.focus();
});

render();