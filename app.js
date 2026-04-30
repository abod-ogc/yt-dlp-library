import { categoryDB } from "./database/database.js";
import validation from "./utils/validation.js";
import { popup } from "../utils/popup.js";
import {
  toggleDialogs,
  toggleToast,
  debounce,
  redirect,
} from "./utils/util.js";

const MODE = {
  add: "add",
  update: "update"
}

const ELEMENTS = {
  addCategoryBtn: document.querySelector(".add-category-btn"),
  searchCategoryInput: document.getElementById("search_category_input"),
  categoryDialog: null,
  categoriesContainer: document.querySelector(".cards-container"),
};

const DIAL = {
  colorNamePlaceholder: null,
  saveCategoryBtn: null,
  categoryNameInput: null,
  categoryColorInput: null,
}

const onSearch = debounce((value) => {
  searchCategory(value);
}, 400);

ELEMENTS.searchCategoryInput.addEventListener("input", (e) => {
  onSearch(e.target.value.trim());
});

ELEMENTS.addCategoryBtn.addEventListener("click", () => {
  ELEMENTS.categoryDialog = categoryDial(MODE.add);
  toggleDialogs(true, ELEMENTS.categoryDialog);
  ELEMENTS.addCategoryBtn.blur();
});

async function searchCategory(value) {
  let categories = await categoryDB.getCategories();
  if (!value) {
    renderCategories(categories);
    return;
  }

  categories = categories.filter((category) => category.name.toLowerCase().includes(value.toLowerCase()));
  renderCategories(categories);
}

async function editCategory(data) {
  ELEMENTS.categoryDialog = categoryDial(
    MODE.update,
    { category: data },
  );
  toggleDialogs(true, ELEMENTS.categoryDialog);
}

function categoryCard(category) {
  let categoryCardEle = document.createElement("div");
  categoryCardEle.classList.add("card");

  categoryCardEle.innerHTML = `
        <div class="category-info">
            <div class="filter-color-container">
                <span class="filter-color"></span>
            </div>
            <div class="info">
                <h4 class="category-name"></h4>
                <p class="category-date-created"> </p>
            </div>
        </div>
        <div class="card-action-btns category-btns">
            <button class="delete-btn">Delete</button>
            <button class="edit-category-btn secondary-btn">Edit</button>
        </div>
    `;

  let categoryName = categoryCardEle.querySelector(".category-name");
  let date = categoryCardEle.querySelector(".category-date-created");
  let filterColor = categoryCardEle.querySelector(".filter-color");

  categoryName.textContent = category.name;
  date.textContent = category.date;
  filterColor.style.setProperty("--category-color", category.color);

  categoryCardEle
    .querySelector(".edit-category-btn")
    .addEventListener("click", (e) => {
      editCategory(category);
      e.target.blur();
    });

  categoryCardEle
    .querySelector(".delete-btn")
    .addEventListener("click", (e) => {
      popup(
        "confirm",
        "Are you sure you want to delete this category ?",
        deleteCategory,
        category.id,
      );
      e.target.blur();
    });

  categoryCardEle.addEventListener("click", (e) => {
    if (e.target.closest(".card-action-btns")) return;

    redirect(category.id, "categoryID", "pages/channels.html");
  });

  return categoryCardEle;
}

function categoryDial(mode, args = null) {
  let dial = document.createElement("div");
  dial.classList.add("popup-dialog");

  dial.innerHTML = `
        <div class="dialog-container">
            <h2 class="dialog-pr-txt"></h2>
            <span class="material-symbols-outlined close-dialog">close</span>
            <div class="input-area">
                <label for="categoryName">Category Name</label>
                <input type="text" name="categoryName" class="popup-field" id="category_name_input" placeholder="e.g., Gaming">
                <span class="input-err-msg">Error: </span>
            </div>
            <div class="input-area">
                <label for="categoryColor">Color</label>
                <div class="color-input-area">
                    <input type="color" name="categoryColor" id="category_color_input">
                    <span class="color-name"></span>
                </div>
                <span class="input-err-msg">Error: </span>
            </div>
            <button class="save-category-btn primary-btn"></button>
        </div>
    `;

  let isAddNewMode = (mode === MODE.add);

  DIAL.colorNamePlaceholder = dial.querySelector(".color-name");
  DIAL.saveCategoryBtn = dial.querySelector(".save-category-btn");
  DIAL.categoryNameInput = dial.querySelector("#category_name_input");
  DIAL.categoryColorInput = dial.querySelector("#category_color_input");

  dial.querySelector(".dialog-pr-txt").textContent = isAddNewMode
    ? "Add new category"
    : `Editing category id: ${args?.category?.id}`;
  DIAL.saveCategoryBtn.textContent = isAddNewMode ? "Add" : "Update";

  if (mode === MODE.update) {
    DIAL.categoryNameInput.value = args.category.name;
    DIAL.categoryColorInput.value = args.category.color;
    DIAL.colorNamePlaceholder.textContent = args.category.color;
  }else{
    DIAL.categoryColorInput.value = "#000000";
    DIAL.colorNamePlaceholder.textContent = "#000000";
  }

  DIAL.categoryColorInput.addEventListener("change", (e) => {
    DIAL.colorNamePlaceholder.textContent = e.target.value
      ? e.target.value
      : "#none";
  });

  DIAL.saveCategoryBtn.addEventListener("click", () => {
    isAddNewMode
      ? saveCategory(true)
      : saveCategory(false, args.category.id);
  });

  dial.querySelector(".close-dialog").addEventListener("click", () => {
    toggleDialogs(false, dial);
  });

  dial.addEventListener("click", (e) => {
    if (e.target === dial) {
      toggleDialogs(false, dial);
    }
  });

  return dial;
}

async function saveCategory(isAddNewMode, id = null) {
  let categoryName = DIAL.categoryNameInput.value.trim();
  let color = DIAL.categoryColorInput.value;

  if (
    !validation.validate(categoryName !== "", validation.setInputErrState, {
      target: DIAL.categoryNameInput,
      msg: "this field is required.",
    })
  )
    return;

  if (isAddNewMode) {
    let isCategoryNameExist = await categoryDB.checkCategoryName(categoryName);
    if (
      !validation.validate(!isCategoryNameExist, validation.setInputErrState, {
        target: DIAL.categoryNameInput,
        msg: "this category name is already exist.",
      })
    )
      return;

    let isColorExist = await categoryDB.checkCategoryColor(color);
    if (
      !validation.validate(!isColorExist, validation.setInputErrState, {
        target: DIAL.categoryColorInput,
        msg: "this color is already exist, set another.",
      })
    )
      return;

    let categoryID = await categoryDB.addCategory(categoryName, color);
    if (categoryID) {
      await loadCategories();
      toggleDialogs(false, ELEMENTS.categoryDialog);
      toggleToast(true, `category id: ${categoryID} saved`);
    }

    return;
  }

  await categoryDB.updateCategory(id, categoryName, color);
  await loadCategories();
  toggleDialogs(false, ELEMENTS.categoryDialog);
  toggleToast(true, `category id: ${id} updated`);
}

async function deleteCategory(id) {
  if (await categoryDB.deleteCategory(id)) {
    toggleToast(true, "category deleted successfully !");
    await loadCategories();
  }
}

async function loadCategories() {
  let categories = await categoryDB.getCategories();
  if (categories) {
    renderCategories(categories);
  }
}

function renderCategories(categories) {
  ELEMENTS.categoriesContainer.innerHTML = "";
  if (categories.length === 0) {
    ELEMENTS.categoriesContainer.textContent = "No categories found.";
  }

  let categoriesFrag = document.createDocumentFragment();
  for (let category of categories) {
    categoriesFrag.append(categoryCard(category));
  }

  ELEMENTS.categoriesContainer.append(categoriesFrag);
}

await loadCategories();
