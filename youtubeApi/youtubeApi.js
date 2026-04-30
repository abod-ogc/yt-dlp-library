const API_KEY = "AIzaSyCH7EmR8WTgnMs_OXmSAU6Gmbh2f6tMhJ4";
const V3_ENDPOINT = "https://www.googleapis.com/youtube/v3";

function extractChannelInfo(url) {
  const patterns = {
    channelId: /youtube\.com\/channel\/(UC[\w-]{22})/,
    handle: /youtube\.com\/@([\w.-]+)/,
  };

  for (let key in patterns) {
    const match = url.match(patterns[key]);
    if (match) return { type: key, value: match[1] };
  }

  return null;
}

async function fetchChannelById(channelId) {
  try {
    const res = await fetch(
      `${V3_ENDPOINT}/channels?part=snippet&id=${channelId}&key=${API_KEY}`,
    );
    if (!res.ok) throw new Error("we catch response error.");

    const data = await res.json();
    if (!data.items.length) return null;

    return {
      channelSearchID: channelId,
      name: data.items[0].snippet.title,
      channelAvatar: data.items[0].snippet.thumbnails.high.url,
    };
  } catch (err) {
    console.log(err);
    return null;
  }
}

async function getChannelIdFromHandle(handle) {
  try {
    const res = await fetch(
      `${V3_ENDPOINT}/search?part=snippet&type=channel&q=${handle}&key=${API_KEY}`,
    );
    if (!res.ok) throw new Error("we catch response error.");

    const data = await res.json();
    if (!data.items.length) return null;

    return data.items[0].snippet.channelId;
  } catch (err) {
    console.log(err);
    return null;
  }
}

export async function getYouTubeChannelData(url) {
  try {
    const info = extractChannelInfo(url);
    if (!info) return null;

    let channelId;

    channelId =
      info.type === "channelId"
        ? (channelId = info.value)
        : await getChannelIdFromHandle(info.value);

    if (!channelId) return null;

    return await fetchChannelById(channelId);
  } catch (err) {
    console.log(err);
    return null;
  }
}

async function getUploadsPlaylistId(channelId) {
  try {
    const res = await fetch(
      `${V3_ENDPOINT}/channels?part=contentDetails&id=${channelId}&key=${API_KEY}`
    );

    if (!res.ok) throw new Error("error fetching channel");

    const data = await res.json();
    if (!data.items.length) return null;

    return data.items[0].contentDetails.relatedPlaylists.uploads;
  } catch (err) {
    console.log(err);
    return null;
  }
}

export async function fetchLastVideos(channelId) {
  try {
    const uploadsPlaylistId = await getUploadsPlaylistId(channelId);
    if (!uploadsPlaylistId) return [];

    const res = await fetch(
      `${V3_ENDPOINT}/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=20&key=${API_KEY}`
    );

    if (!res.ok) throw new Error("error fetching videos");

    const data = await res.json();

    return data.items.map(item => ({
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails.high.url,
      videoUrl: `https://www.youtube.com/watch?v=${item.snippet.resourceId.videoId}`,
      publishedAt: new Date(item.snippet.publishedAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
    }));
  } catch (err) {
    console.log(err);
    return [];
  }
}