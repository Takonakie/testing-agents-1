(function () {
  "use strict";

  var STORAGE_KEY = "todos";

  var form = document.getElementById("todo-form");
  var input = document.getElementById("todo-input");
  var list = document.getElementById("todo-list");
  var emptyMessage = document.getElementById("empty-message");

  var todos = loadTodos();
  var lastId = 0;

  // Strictly increasing ids, so two items added in the same millisecond never collide.
  function newId() {
    lastId = Math.max(Date.now(), lastId + 1);
    return lastId;
  }

  function loadTodos() {
    try {
      var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!Array.isArray(parsed)) {
        return [];
      }
      // Keep only well-formed entries so a partly corrupt value cannot break rendering.
      return parsed.filter(function (t) {
        return (
          t &&
          typeof t.id === "number" &&
          typeof t.text === "string" &&
          typeof t.done === "boolean"
        );
      });
    } catch (err) {
      return [];
    }
  }

  function saveTodos() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (err) {
      // Storage can be full or disabled; the list still works for this session.
    }
  }

  function render() {
    list.textContent = "";

    todos.forEach(function (todo) {
      var li = document.createElement("li");
      li.className = "todo-item" + (todo.done ? " done" : "");

      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = todo.done;
      checkbox.setAttribute("aria-label", "Mark done: " + todo.text);
      checkbox.addEventListener("change", function () {
        toggle(todo.id);
      });

      var text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.text;

      var del = document.createElement("button");
      del.type = "button";
      del.className = "delete-btn";
      del.textContent = "Delete";
      del.setAttribute("aria-label", "Delete: " + todo.text);
      del.addEventListener("click", function () {
        remove(todo.id);
      });

      li.appendChild(checkbox);
      li.appendChild(text);
      li.appendChild(del);
      list.appendChild(li);
    });

    emptyMessage.hidden = todos.length > 0;
  }

  function commit() {
    saveTodos();
    render();
  }

  function add(text) {
    todos.push({ id: newId(), text: text, done: false });
    commit();
  }

  function toggle(id) {
    todos.forEach(function (t) {
      if (t.id === id) {
        t.done = !t.done;
      }
    });
    commit();
  }

  function remove(id) {
    todos = todos.filter(function (t) {
      return t.id !== id;
    });
    commit();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var text = input.value.trim();
    if (!text) {
      return;
    }
    add(text);
    input.value = "";
    input.focus();
  });

  render();
})();
