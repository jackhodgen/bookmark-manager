const bookmarkForm = document.getElementById("bookmark-form");
const bookmarkDiv = document.getElementById("bookmarks");

async function loadBookmarks() {
  const res = await fetch("/api/bookmarks");
  const bookmarks = await res.json();

  let html = "<h2>My Bookmarks</h2>";

  bookmarks.forEach((bookmark) => {
    html += `
      <div class="bookmark">
        <strong>${bookmark.title}</strong><br>
        <a href="${bookmark.url}" target="_blank">${bookmark.url}</a><br>
        <small>Category: ${bookmark.category}</small><br>
        <button onclick="editBookmark(${bookmark.id})" style="background-color: #ffc107; margin-top: 10px;">Edit</button>
        <button onclick="deleteBookmark(${bookmark.id})" style="background-color: #dc3545; margin-top: 10px;">Delete</button>
      </div>
    `;
  });
  bookmarkDiv.innerHTML = html;
}

async function addNewBookMark(e) {
  e.preventDefault();

  const title = document.getElementById("title").value;
  const url = document.getElementById("url").value;
  const category = document.getElementById("category").value;

  // Check if editing or creating
  const editId = bookmarkForm.dataset.editId;

  if (editId) {
    const response = await fetch(`/api/bookmarks/${editId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, url, category }),
    });

    const updatedBookmark = await response.json();
    console.log("Updated:", updatedBookmark);

    // Clear edit mode
    delete bookmarkForm.dataset.editId;
    document.getElementById("add-bookmark").textContent = "Add Bookmark";
  } else {
    const response = await fetch("/api/bookmarks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, url, category }),
    });

    const newBookmark = await response.json();
    console.log("Added:", newBookmark);
  }

  bookmarkForm.reset();
  loadBookmarks();
}

async function deleteBookmark(id) {
  const response = await fetch(`/api/bookmarks/${id}`, {
    method: "DELETE",
  });

  if (response.ok) {
    console.log("Deleted Bookmark: ", id);
    loadBookmarks();
  } else {
    console.error("Failed to delete");
  }
}

async function editBookmark(id) {
  const response = await fetch(`/api/bookmarks/${id}`);
  const bookmark = await response.json();

  document.getElementById("title").value = bookmark.title;
  document.getElementById("url").value = bookmark.url;
  document.getElementById("category").value = bookmark.category;

  bookmarkForm.dataset.editId = id;

  document.getElementById("add-bookmark").textContent = "Update Bookmark";
}

loadBookmarks();
bookmarkForm.addEventListener("submit", addNewBookMark);
