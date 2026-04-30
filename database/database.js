import Dexie from "https://unpkg.com/dexie/dist/modern/dexie.mjs";
import { formatDate } from "../utils/util.js";

const db = new Dexie("ytDlpDB");

db.version(1).stores({
  categories: "++id, name, date, color",
  channels: "++id, name, link, channelAvatar, categoryID, channelSearchID",
});

async function addCategory(name, color) {
  try {
    let date = formatDate();
    const id = await db.categories.add({ name, date, color });

    return id;
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function checkCategoryName(name) {
  try {
    let result = await db.categories.where("name").equals(name).first();

    return !!result;
  } catch (err) {
    console.log(err);
  }
}

async function checkCategoryColor(color) {
  try {
    let result = await db.categories.where("color").equals(color).first();

    return !!result;
  } catch (err) {
    console.log(err);
  }
}

async function getCategories() {
  try {
    return await db.categories.toArray();
  } catch (err) {
    console.log(err);
    return null;
  }
}

async function updateCategory(id, name, color) {
  try {
    await db.categories.update(id, { name, color });
    return true;
  } catch (err) {
    console.log(err);
    return false;
  }
}

async function deleteCategory(id) {
  try {
    await db.categories.delete(id);
    return true;
  } catch (err) {
    console.log(err);
    return false;
  }
}

async function addChannel(
  name,
  link,
  channelAvatar,
  categoryID,
  channelSearchID,
) {
  try {
    const id = await db.channels.add({
      name,
      link,
      channelAvatar,
      categoryID,
      channelSearchID,
    });

    return id;
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function updateChannel(id, name, link, channelAvatar, categoryID) {
  try {
    return await db.channels.update(id, {
      name: name,
      link: link,
      channelAvatar: channelAvatar,
      categoryID: categoryID,
    });
  } catch (err) {
    console.log(err);
  }
}

async function checkChannel(link) {
  try {
    let result = await db.channels.where("link").equals(link).first();

    return !!result;
  } catch (err) {
    console.log(err);
  }
}

async function getChannels(categoryID) {
  try {
    return await db.channels.where("categoryID").equals(categoryID).toArray();
  } catch (err) {
    console.log(err);
    return null;
  }
}

async function deleteChannel(id) {
  try {
    await db.channels.delete(id);
    return true;
  } catch (err) {
    console.log(err);
    return false;
  }
}

export const categoryDB = {
  addCategory,
  checkCategoryName,
  checkCategoryColor,
  getCategories,
  deleteCategory,
  updateCategory,
};

export const channelDB = {
  addChannel,
  updateChannel,
  checkChannel,
  getChannels,
  deleteChannel,
};
