// ================== Image Gallery Logic ==================
const uploadForm = document.getElementById("uploadForm");
const fileInput = document.getElementById("fileInput");
const titleInput = document.getElementById("titleInput");
const gallery = document.getElementById("gallery");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
const clearAllBtn = document.getElementById("clearAll");

let images = JSON.parse(localStorage.getItem("gallery_data")) || [];

// Save
function saveImages() {
  localStorage.setItem("gallery_data", JSON.stringify(images));
}

// Render
function renderGallery() {
  const query = searchInput.value.toLowerCase();
  const filter = filterSelect.value;

  gallery.innerHTML = "";

  const visible = images.filter(img => {
    const matchesQuery =
      img.title.toLowerCase().includes(query) ||
      img.fileName.toLowerCase().includes(query);
    const matchesFilter =
      filter === "all" || (filter === "favorites" && img.favorite);
    return matchesQuery && matchesFilter;
  });

  if (!visible.length) {
    gallery.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:gray;">No images found.</p>`;
    return;
  }

  visible.forEach(img => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img src="${img.url}" alt="${img.title}"/>
      <div class="card-body">
        <div>
          <h3>${img.title}</h3>
          <p>${img.fileName}</p>
        </div>
        <div class="card-actions">
          <button class="fav-btn ${img.favorite ? "active" : ""}">
            ${img.favorite ? "❤️" : "🤍"}
          </button>
          <button class="del-btn">🗑️</button>
        </div>
      </div>
    `;

    // Favorite toggle
    card.querySelector(".fav-btn").addEventListener("click", () => {
      img.favorite = !img.favorite;
      saveImages();
      renderGallery();
    });

    // Delete
    card.querySelector(".del-btn").addEventListener("click", () => {
      if (confirm("Delete this image?")) {
        images = images.filter(i => i.id !== img.id);
        saveImages();
        renderGallery();
      }
    });

    gallery.appendChild(card);
  });
}

// Upload
uploadForm.addEventListener("submit", e => {
  e.preventDefault();
  const file = fileInput.files[0];
  if (!file) return alert("Please select an image");

  const url = URL.createObjectURL(file);
  const title = titleInput.value || file.name;

  const newImage = {
    id: Date.now(),
    url,
    title,
    fileName: file.name,
    favorite: false,
    createdAt: new Date().toISOString(),
  };

  images.unshift(newImage);
  saveImages();
  renderGallery();

  fileInput.value = "";
  titleInput.value = "";
});

// Search & Filter
searchInput.addEventListener("input", renderGallery);
filterSelect.addEventListener("change", renderGallery);

// Clear all
clearAllBtn.addEventListener("click", () => {
  if (confirm("Clear all images?")) {
    images = [];
    saveImages();
    renderGallery();
  }
});

// Initial render
renderGallery();
