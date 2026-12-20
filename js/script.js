document.addEventListener("DOMContentLoaded", () => {
  const artGrid = document.querySelector("#artGrid");
  const searchInput = document.querySelector("#searchInput");
  const filterButtons = document.querySelectorAll(".filter-button");
  const emptyMessage = document.querySelector("#emptyMessage");
  const addWorkForm = document.querySelector("#addWorkForm");
  const addMessage = document.querySelector("#addMessage");
  const addSubmit = document.querySelector("#addSubmit");
  const tableFilter = document.querySelector("#tableFilter");
  const tableBody = document.querySelector("#worksTable tbody");
  const tableMessage = document.querySelector("#tableMessage");
  let activeCategory = "Все";
  let nextNumber = 9;
  let isSending = false;
  function filterGallery() {
    const query = searchInput.value.trim().toLowerCase();
    const cards = artGrid.querySelectorAll(".art-card");
    let visibleCount = 0;
    cards.forEach((card) => {
      const title = (card.dataset.title || "").toLowerCase();
      const category = card.dataset.category || "";
      const favorite = card.dataset.favorite === "true";
      const matchesText = title.includes(query);
      let matchesCategory;
      if (activeCategory === "Все") {
        matchesCategory = true;
      } else if (activeCategory === "Избранное") {
        matchesCategory = favorite;
      } else {
        matchesCategory = category === activeCategory;
      }
      const isVisible = matchesText && matchesCategory;
      card.hidden = !isVisible;
      if (isVisible) visibleCount++;
    });
    emptyMessage.hidden = visibleCount !== 0;
  }
  searchInput.addEventListener("input", filterGallery);
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      activeCategory = button.dataset.filter;
      filterGallery();
    });
  });
  function updateSelectedCount() {
    const selectedCount = tableBody.querySelectorAll("tr.is-selected").length;
    tableMessage.textContent = `Выделенных строк: ${selectedCount}`;
  }
  function removeTableRowByTitle(title) {
    if (!title) return;
    const rows = Array.from(tableBody.querySelectorAll("tr"));
    rows.forEach((row, index) => {
      const cells = row.querySelectorAll("td");
      if (cells.length < 2) return;
      if (cells[1].textContent.trim() !== title) return;
      const prev = rows[index - 1];
      if (prev) {
        const prevCells = prev.querySelectorAll("td");
        const prevCategoryCell = prevCells[2];
        if (prevCategoryCell) {
          const rowspan = Number(prevCategoryCell.getAttribute("rowspan") || 1);
          if (rowspan > 1) {
            prevCategoryCell.setAttribute("rowspan", String(rowspan - 1));
          }
        }
      }
      row.remove();
    });
    updateSelectedCount();
  }
  function addTableRow(data) {
    const row = document.createElement("tr");
    const numberCell = document.createElement("td");
    numberCell.textContent = String(nextNumber).padStart(2, "0");
    const titleCell = document.createElement("td");
    titleCell.textContent = data.title;
    const categoryCell = document.createElement("td");
    categoryCell.textContent = data.category;
    const yearCell = document.createElement("td");
    yearCell.textContent = data.year;
    const materialCell = document.createElement("td");
    materialCell.textContent = data.material;
    const statusCell = document.createElement("td");
    statusCell.textContent = "В галерее";
    row.append(
      numberCell,
      titleCell,
      categoryCell,
      yearCell,
      materialCell,
      statusCell
    );
    tableBody.append(row);
  }
  artGrid.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".remove-card");
    if (!removeButton) return;
    const card = removeButton.closest(".art-card");
    if (!card) return;
    const title = card.dataset.title || "";
    card.remove();
    removeTableRowByTitle(title);
    filterGallery();
  });
  function getAddWorkData() {
    const titleField = document.querySelector("#workTitle");
    const yearField = document.querySelector("#workYear");
    const categoryField = document.querySelector("#workCategory");
    const emailField = document.querySelector("#workEmail");
    const imageField = document.querySelector("#workImage");
    const descriptionField = document.querySelector("#workDescription");
    const favoriteField = document.querySelector("#workFavorite");
    const materialField = addWorkForm.querySelector(
      'input[name="material"]:checked'
    );
    return {
      title: titleField ? titleField.value.trim() : "",
      year: yearField ? Number(yearField.value) : 0,
      category: categoryField ? categoryField.value : "",
      email: emailField ? emailField.value.trim() : "",
      image: imageField ? imageField.value.trim() : "",
      description: descriptionField ? descriptionField.value.trim() : "",
      favorite: favoriteField ? favoriteField.checked : false,
      material: materialField ? materialField.value : "Карандаш",
    };
  }
  function validateAddWork() {
    const data = getAddWorkData();
    const errors = [];
    if (data.title.length < 2) {
      errors.push("название — минимум 2 символа");
    }
    if (!data.category) {
      errors.push("выбери категорию");
    }
    if (!(data.year >= 1900 && data.year <= 2026)) {
      errors.push("год — от 1900 до 2026");
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
    if (!emailOk) {
      errors.push("email — формат name@example.com");
    }
    const imageOk =
      data.image === "" || /^(https?:\/\/|assets\/).+/i.test(data.image);
    if (!imageOk) {
      errors.push("ссылка на изображение — http(s):// или assets/...");
    }
    if (data.description !== "" && data.description.length < 5) {
      errors.push("описание — минимум 5 символов или оставь пустым");
    }
    return { isValid: errors.length === 0, errors, data };
  }
  addWorkForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (isSending) return;
    const result = validateAddWork();
    if (!result.isValid) {
      addMessage.textContent = `Ошибка: ${result.errors.join("; ")}.`;
      addMessage.classList.remove("is-success");
      addMessage.classList.add("is-error");
      return;
    }
    const data = result.data;
    isSending = true;
    if (addSubmit) addSubmit.disabled = true;
    const card = document.createElement("article");
    card.classList.add("art-card");
    card.dataset.category = data.category;
    card.dataset.title = data.title;
    card.dataset.favorite = data.favorite ? "true" : "false";
    const imageBox = document.createElement("div");
    imageBox.classList.add("art-image");
    const image = document.createElement("img");
    const placeholderImage = "assets/images/placeholder.jpg";
    image.src = data.image || placeholderImage;
    image.alt = data.image
      ? `Изображение работы «${data.title}»`
      : `Заглушка для работы «${data.title}»`;
    image.loading = "lazy";
    image.addEventListener("error", () => {
      if (image.src.endsWith("placeholder.jpg")) return;
      image.src = placeholderImage;
      image.alt = `Заглушка для работы «${data.title}»`;
    });
    imageBox.append(image);
    const info = document.createElement("div");
    info.classList.add("art-card-info");
    const textBlock = document.createElement("div");
    const heading = document.createElement("h3");
    heading.textContent = data.title;
    const detail = document.createElement("p");
    detail.textContent = `${data.category} · ${data.year} · ${data.material}`;
    textBlock.append(heading, detail);
    const marker = document.createElement("span");
    marker.textContent = data.favorite
      ? "★"
      : String(nextNumber).padStart(2, "0");
    nextNumber++;
    info.append(textBlock, marker);
    const removeButton = document.createElement("button");
    removeButton.classList.add("remove-card");
    removeButton.type = "button";
    removeButton.textContent = "Удалить";
    removeButton.setAttribute("aria-label", `Удалить работу «${data.title}»`);
    card.append(imageBox, info, removeButton);
    artGrid.append(card);
    addTableRow(data);
    addMessage.textContent = data.description
      ? `Успех: работа «${data.title}» добавлена. Email: ${data.email}. Описание: ${data.description}`
      : `Успех: работа «${data.title}» добавлена в галерею. Email: ${data.email}.`;
    addMessage.classList.remove("is-error");
    addMessage.classList.add("is-success");
    addWorkForm.reset();
    const defaultFilter = Array.from(filterButtons).find(
      (item) => item.dataset.filter === "Все"
    );
    if (defaultFilter) {
      filterButtons.forEach((item) => item.classList.remove("is-active"));
      defaultFilter.classList.add("is-active");
    }
    activeCategory = "Все";
    searchInput.value = "";
    filterGallery();
    window.setTimeout(() => {
      isSending = false;
      if (addSubmit) addSubmit.disabled = false;
    }, 600);
  });
  tableFilter.addEventListener("input", () => {
    const query = tableFilter.value.trim().toLowerCase();
    tableBody.querySelectorAll("tr").forEach((row) => {
      row.hidden = !row.textContent.toLowerCase().includes(query);
    });
  });
  tableBody.addEventListener("click", (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    row.classList.toggle("is-selected");
    updateSelectedCount();
  });
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      searchInput.value = "";
      filterGallery();
    }
  });
});