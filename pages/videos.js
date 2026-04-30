import { fetchLastVideos } from "../youtubeApi/youtubeApi.js";
import {toggleDialogs} from "../utils/util.js";

const ELEMENTS = {
    videosContainer: document.querySelector(".cards-container"),
};

const channelID = new URLSearchParams(window.location.search).get("channelSearchID");

function getVideoCard(videoData){
    let videoCard = document.createElement('div');
    videoCard.classList.add("card");

    videoCard.innerHTML = `
        <img src="" alt="" class="video-thumbnail">
        <h3 class="video-title"></h3>
        <p class="published-date"></p>
    `;

    let videoThumbnail = videoCard.querySelector(".video-thumbnail");
    let videoTitle = videoCard.querySelector(".video-title");
    let publishedDate = videoCard.querySelector(".published-date");

    videoThumbnail.src = videoData.thumbnail;
    videoTitle.textContent = videoData.title;
    publishedDate.textContent = videoData.publishedAt;

    videoCard.addEventListener('click', () => {
        toggleDialogs(true, toggleCommandEditor(videoData.videoUrl));
    });
    
    return videoCard;
}

function toggleCommandEditor(link){
    let editor = document.createElement('div');
    editor.classList.add("popup-dialog");
    editor.innerHTML = `
        <div class="dialog-container">
            <h2 class="dialog-pr-txt">Command Editor</h2>
            <span class="material-symbols-outlined close-dialog">close</span>
            <div class="command-fillters">
                <div class="input-area">
                    <label for="quality">Quality</label>
                    <select name="quality" id="qualityList">
                        <option value="480" selected>480p</option>
                        <option value="720">720p</option>
                        <option value="1080">1080p</option>
                    </select>
                </div>
            </div>
            <div class="input-area">
                <label for="commandLink">Final Command</label>
                <textarea type="text" name="commandLink" id="command_link" readonly></textarea>
            </div>
            <button class="copy-command primary-btn">Copy</button>
        </div>
    `;

    editor.querySelector(".close-dialog").addEventListener("click", () => {
        toggleDialogs(false, editor);
    });

    editor.addEventListener("click", (e) => {
        if (e.target === editor) {
            toggleDialogs(false, editor);
        }
    });

    let selectedQuality = "480";
    let command = `yt-dlp -f "bv*[height<=${selectedQuality}]+ba/best" --merge-output-format mp4 "${link}"`;
    let qualityList = editor.querySelector("#qualityList");
    let commandPlaceholder = editor.querySelector("#command_link");
    let copyCommand = editor.querySelector(".copy-command");

    commandPlaceholder.textContent = command;

    qualityList.addEventListener('change', (e) => {
        selectedQuality = e.target.value;
        command = `yt-dlp -f "bv*[height<=${selectedQuality}]+ba/best" --merge-output-format mp4 "${link}"`;
        commandPlaceholder.textContent = command;
    });

    copyCommand.addEventListener('click', () => {
        navigator.clipboard.writeText(commandPlaceholder.textContent);
        copyCommand.textContent = "Copied !";

        setTimeout(() => {
            copyCommand.textContent = "Copy";
        }, 1000)
    });

    return editor;
}

async function loadVideos() {
  let videos = await fetchLastVideos(channelID);
  if (videos) {
    renderVideos(videos);
  }
}

function renderVideos(videos) {
  ELEMENTS.videosContainer.innerHTML = "";
  if (!videos) {
    ELEMENTS.videosContainer.textContent = "No videos found.";
  }

  let videosFrag = document.createDocumentFragment();
  for (let video of videos) {
    videosFrag.append(getVideoCard(video));
  }

  ELEMENTS.videosContainer.append(videosFrag);
}

await loadVideos();