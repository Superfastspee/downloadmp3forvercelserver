const express = require("express");
const ytdl = require("ytdl-core");
const ffmpeg = require("fluent-ffmpeg");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/api/mp3", async (req, res) => {
    const url = req.query.url;
    if (!url) return res.status(400).send("URL is required");

    try {
        const info = await ytdl.getInfo(url);
        const title = info.videoDetails.title.replace(/[^\w\s-]/gi, "");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${title}.mp3"`
        );
        res.setHeader("Content-Type", "audio/mpeg");

        const stream = ytdl(url, { quality: "highestaudio" });

        ffmpeg(stream)
            .audioBitrate(128)
            .format("mp3")
            .on("error", (err) => {
                console.error("FFmpeg error:", err);
                res.status(500).send("Could not convert to MP3");
            })
            .pipe(res, { end: true });

    } catch (err) {
        console.error("YTDL error:", err.message);
        res.status(500).send("Could not download video");
    }
});

app.listen(PORT, () => {
    console.log(`MP3 API listening on port ${PORT}`);
});
