import { channelDB } from "../database/database.js";
import validation from "../utils/validation.js";
import {popup} from "../utils/popup.js";
import { getYouTubeChannelData } from "../youtubeApi/youtubeApi.js";
import {
  toggleDialogs,
  toggleToast,
  debounce,
  redirect,
} from "../utils/util.js";

const MODE = {
  add: "add",
  update: "update"
}

const DIAL = {
  channelName: null,
  channelImg: null,
  channelLinkInput: null,
  saveChannelBtn: null,
}

const categoryIDParam = new URLSearchParams(window.location.search).get("categoryID");

const ELEMENTS = {
  addChannelBtn: document.querySelector(".add-channel-btn"),
  searchChannelInput: document.getElementById("search_channel_input"),
  channelDialog: null,
  channelsContainer: document.querySelector(".cards-container"),
};

function isValidYouTubeChannel(url) {
  const youtubeChannelRegex =
    /^(https?:\/\/)?(www\.)?youtube\.com\/(channel\/UC[\w-]{22}|@[\w.-]+|c\/[\w-]+|user\/[\w-]+)\/?$/;
  return youtubeChannelRegex.test(url);
}

const onSearch = debounce((value) => {
  searchChannel(value);
}, 400);

ELEMENTS.searchChannelInput.addEventListener("input", (e) => {
  onSearch(e.target.value.trim());
});

ELEMENTS.addChannelBtn.addEventListener("click", () => {
  ELEMENTS.channelDialog = channelDial(MODE.add);
  toggleDialogs(true, ELEMENTS.channelDialog);
  ELEMENTS.addChannelBtn.blur();
});

async function searchChannel(value) {
  let channels = await channelDB.getChannels(categoryIDParam);
  if (channels) {
    channels = channels.filter((channel) =>
      channel.name.toLowerCase().includes(value),
    );
    renderChannels(channels);
  }
}

function channelCard(channel) {
  let channelCardEle = document.createElement("div");
  channelCardEle.classList.add("card");

  channelCardEle.innerHTML = `
        <img src="" alt="" class="channel-avatar">
        <h3 class="channel-name"></h3>
        <div class="card-action-btns channel-btns">
            <button class="delete-btn">Delete</button>
            <button class="edit-channel-btn secondary-btn">Edit</button>
        </div>
    `;

  DIAL.channelName = channelCardEle.querySelector(".channel-name");
  DIAL.channelImg = channelCardEle.querySelector(".channel-avatar");

  DIAL.channelName.textContent = channel.name;
  DIAL.channelImg.src = channel.channelAvatar;
  DIAL.channelImg.alt = channel.name;

  channelCardEle
    .querySelector(".edit-channel-btn")
    .addEventListener("click", (e) => {
      editChannel(channel);
      e.target.blur();
    });

  channelCardEle.querySelector(".delete-btn").addEventListener("click", (e) => {
    popup(
      "confirm",
      "Are you sure you want to delete this channel ?",
      deleteChannel,
      channel.id,
    );
    e.target.blur();
  });

  channelCardEle.addEventListener("click", (e) => {
    if (e.target.closest(".card-action-btns")) return;

    redirect(channel.channelSearchID, "channelSearchID", "videos.html");
  });

  return channelCardEle;
}

function channelDial(mode, args = null) {
  let dial = document.createElement("div");
  dial.classList.add("popup-dialog");

  dial.innerHTML = `
        <div class="dialog-container">
            <h2 class="dialog-pr-txt"></h2>
            <span class="material-symbols-outlined close-dialog">close</span>
            <div class="input-area">
                <label for="channelLink">Channel Link</label>
                <input type="text" name="channelName" class="popup-field" id="channel_link_input" placeholder="e.g., BanderitaX">
                <span class="input-err-msg">Error: </span>
            </div>
            <button class="save-channel-btn primary-btn"></button>
        </div>
    `;

  let isAddNewMode = mode === MODE.add;
  DIAL.channelLinkInput = dial.querySelector("#channel_link_input");
  DIAL.saveChannelBtn = dial.querySelector(".save-channel-btn");

  dial.querySelector(".dialog-pr-txt").textContent = isAddNewMode
    ? "Add new channel"
    : `Editing channel id: ${args.channel.id}`;

  DIAL.saveChannelBtn.textContent = isAddNewMode ? "Add" : "Update";
  if (mode === MODE.update) DIAL.channelLinkInput.value = args.channel.link;

  DIAL.saveChannelBtn.addEventListener("click", () => {
    isAddNewMode
      ? saveChannel(isAddNewMode)
      : saveChannel(isAddNewMode, args.channel.id);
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

async function editChannel(data) {
  ELEMENTS.channelDialog = channelDial(MODE.update,{ channel: data },);
  toggleDialogs(true, ELEMENTS.channelDialog);
}

async function saveChannel(isAddNewMode, channelID = null) {
  let channelLink = DIAL.channelLinkInput.value.trim();

  if (
    !validation.validate(channelLink !== "", validation.setInputErrState, {
      target: DIAL.channelLinkInput,
      msg: "this field is required.",
    })
  )
    return;

  let isChannelExist = await channelDB.checkChannel(channelLink);
  if (
    !validation.validate(!isChannelExist, validation.setInputErrState, {
      target: DIAL.channelLinkInput,
      msg: "this channel is already exist.",
    })
  )
    return;

  if (
    !validation.validate(
      isValidYouTubeChannel(channelLink),
      validation.setInputErrState,
      {
        target: DIAL.channelLinkInput,
        msg: "enter a valid youtube channel link.",
      },
    )
  )
    return;

  let channelData = await getYouTubeChannelData(channelLink);

  if (isAddNewMode) {
    let channelID = await channelDB.addChannel(
      channelData.name,
      channelLink,
      channelData.channelAvatar,
      categoryIDParam,
      channelData.channelSearchID
    );
    if (channelID) {
      await loadChannels();
      toggleDialogs(false, ELEMENTS.channelDialog);
      toggleToast(true, `channel id: ${channelID} saved`);
    }
  } else {
    await channelDB.updateChannel(
      channelID,
      channelData.name,
      channelLink,
      channelData.channelAvatar,
      categoryIDParam,
      channelData.channelSearchID
    );

    await loadChannels();
    toggleDialogs(false, ELEMENTS.channelDialog);
    toggleToast(true, `channel id: ${channelID} updated`);
  }
}

async function deleteChannel(id) {
  if (await channelDB.deleteChannel(id)) {
    toggleToast(true, "channel deleted successfully !");
    await loadChannels();
  }
}

async function loadChannels() {
  let channels = await channelDB.getChannels(categoryIDParam);
  if (channels) {
    renderChannels(channels);
  }
}

function renderChannels(channels) {
  ELEMENTS.channelsContainer.innerHTML = "";
  if (channels.length === 0) {
    ELEMENTS.channelsContainer.textContent = "No channels found.";
  }

  let channelsFrag = document.createDocumentFragment();
  for (let channel of channels) {
    channelsFrag.append(channelCard(channel));
  }

  ELEMENTS.channelsContainer.append(channelsFrag);
}

await loadChannels();
