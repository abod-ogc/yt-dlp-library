# YT-DLP Library: The Ultimate Command Generator
[![Ask DeepWiki](https://devin.ai/assets/askdeepwiki.png)](https://deepwiki.com/abod-ogc/yt-dlp-library)

YT-DLP Library is a front-end web application designed to simplify the process of downloading media from YouTube. It allows you to organize your favorite YouTube channels into categories, browse their latest videos, and instantly generate `yt-dlp` download commands with customizable quality settings. All your data is stored locally in your browser, ensuring privacy and ease of use without needing a backend server.

## Features

- **Category Management**: Create, edit, and delete custom categories to organize your channel subscriptions. Each category can be assigned a unique color for easy identification.
- **Channel Organization**: Add YouTube channels to your categories using their URL. The application automatically fetches the channel's name and avatar using the YouTube API.
- **Video Browser**: View the latest 20 videos from any saved channel in a clean, card-based interface.
- **Command Generator**: Click on any video to open a command editor.
    - Select your desired video quality (e.g., 480p, 720p, 1080p).
    - Instantly generate the corresponding `yt-dlp` command.
    - Copy the command to your clipboard with a single click.
- **Local Data Storage**: Utilizes IndexedDB via Dexie.js to store all your categories and channel lists directly in your browser. No account or cloud storage is required.
- **Search Functionality**: Quickly find categories and channels with a built-in search feature.
- **Responsive Design**: A clean and functional UI that works across different screen sizes.

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES Modules)
- **Database**: IndexedDB managed with [Dexie.js](https://dexie.org/)
- **API**: [YouTube Data API v3](https://developers.google.com/youtube/v3) for fetching channel and video metadata.

## Setup and Usage

To run this project locally, you will need a YouTube Data API v3 key.

1.  **Get a YouTube Data API Key**:
    - Go to the [Google Cloud Console](https://console.cloud.google.com/).
    - Create a new project.
    - Enable the "YouTube Data API v3".
    - Create credentials for an API key.

2.  **Clone the Repository**:
    ```sh
    git clone https://github.com/abod-ogc/yt-dlp-library.git
    cd yt-dlp-library
    ```

3.  **Add Your API Key**:
    - Open the file `youtubeApi/youtubeApi.js`.
    - Replace the placeholder string `"WRITE_YOUR_API_KEY_HERE"` with your actual API key.
    ```javascript
    // In youtubeApi/youtubeApi.js
    const API_KEY = "YOUR_OWN_API_KEY";
    ```

4.  **Run the Application**:
    Since the project uses ES Modules, you need to serve the files from a local web server to avoid CORS issues.

    - **Using Python**:
      If you have Python installed, you can run a simple HTTP server:
      ```sh
      # For Python 3
      python -m http.server
      ```

    - **Using Node.js**:
      If you have Node.js, you can use a package like `live-server`:
      ```sh
      npm install -g live-server
      live-server
      ```
    - Open your browser and navigate to the address provided by the server (e.g., `http://localhost:8000` or `http://127.0.0.1:8080`).

## How It Works

The application provides a seamless workflow for managing and downloading YouTube content:

1.  **Home Page (`index.html`)**: This is the main entry point where you can view and manage your categories. You can add new categories, search for existing ones, and edit or delete them.
2.  **Channels Page (`pages/channels.html`)**: Clicking on a category takes you to this page, which displays all the YouTube channels saved within that category. You can add new channels by providing their YouTube URL (e.g., `https://www.youtube.com/@username` or `https://www.youtube.com/channel/UC...`).
3.  **Videos Page (`pages/videos.html`)**: Clicking on a channel card navigates you to a page that lists the latest videos from that channel, fetched in real-time using the YouTube API.
4.  **Command Generation**: When you click on a video, a modal appears. This "Command Editor" allows you to select a video quality and generates a `yt-dlp` command that you can copy and paste directly into your terminal to download the video.

## Project Structure

```
.
├── app.js                  # Main script for the homepage (category management)
├── index.html              # Homepage for categories
├── style.css               # Global styles for the application
├── database/
│   └── database.js         # Dexie.js schema and database interaction logic
├── pages/
│   ├── channels.html       # Page to display channels within a category
│   ├── channels.js         # Script for channel management
│   ├── videos.html         # Page to display a channel's latest videos
│   └── videos.js           # Script for fetching videos and generating commands
├── utils/
│   ├── popup.js            # Logic for confirmation dialogs
│   ├── toastAlert.js       # Logic for toast notifications
│   ├── util.js             # Helper functions (redirects, formatting, etc.)
│   └── validation.js       # Input validation logic
└── youtubeApi/
    └── youtubeApi.js       # Functions for interacting with the YouTube Data API
