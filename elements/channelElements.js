import { popup } from "../utils/popup.js";

function channelCard(channel, callback) {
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

  let channelName = channelCardEle.querySelector(".channel-name");
  let channelImg = channelCardEle.querySelector(".channel-avatar");

  channelName.textContent = channel.name;
  channelImg.src = channel.channelAvatar;
  channelImg.alt = channel.name;

  channelCardEle
    .querySelector(".edit-channel-btn")
    .addEventListener("click", (e) => {
      callback.editChannel(channel);
      e.target.blur();
    });

  channelCardEle.querySelector(".delete-btn").addEventListener("click", (e) => {
    popup(
      "confirm",
      "Are you sure you want to delete this channel ?",
      callback.deleteChannel,
      channel.id,
    );
    e.target.blur();
  });

  channelCardEle.addEventListener("click", (e) => {
    if (e.target.closest(".card-action-btns")) return;

    callback.redirect(channel.channelSearchID, "channelSearchID", "videos.html");
  });

  return channelCardEle;
}

function channelDial(mode, callback, args = null) {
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

  let isAddNewMode = mode === "add";
  let channelLinkInput = dial.querySelector("#channel_link_input");
  let saveChannelBtn = dial.querySelector(".save-channel-btn");

  dial.querySelector(".dialog-pr-txt").textContent = isAddNewMode
    ? "Add new channel"
    : `Editing channel id: ${args.channel.id}`;
  saveChannelBtn.textContent = isAddNewMode ? "Add" : "Update";

  if (mode === "edit") channelLinkInput.value = args.channel.link;

  saveChannelBtn.addEventListener("click", () => {
    isAddNewMode
      ? callback.saveChannel(true, channelLinkInput)
      : callback.saveChannel(false, channelLinkInput, args.channel.id);
  });

  dial.querySelector(".close-dialog").addEventListener("click", () => {
    callback.toggleDialogs(false, dial);
  });

  dial.addEventListener("click", (e) => {
    if (e.target === dial) {
      callback.toggleDialogs(false, dial);
    }
  });

  return dial;
}

export default {
  channelCard,
  channelDial,
};
