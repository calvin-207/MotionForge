import { spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { resolve } from "node:path";

const videoPath = resolve("outputs/math-angle-draft.mp4");
const stat = statSync(videoPath);

if (stat.size < 50_000) {
  throw new Error("MP4 文件过小，可能只生成了空视频或错误页面：" + stat.size + " bytes");
}

const probe = spawnSync("ffprobe", [
  "-v", "error",
  "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate",
  "-of", "json",
  videoPath
], { encoding: "utf8" });

if (probe.status !== 0) {
  throw new Error("ffprobe 检查失败：" + probe.stderr);
}

const metadata = JSON.parse(probe.stdout);
const video = metadata.streams.find((stream) => stream.codec_type === "video");
const audio = metadata.streams.find((stream) => stream.codec_type === "audio");
const duration = Number(metadata.format.duration);
const [fpsNumerator, fpsDenominator] = (video?.r_frame_rate || "0/1").split("/").map(Number);
const fps = fpsDenominator ? fpsNumerator / fpsDenominator : 0;

if (!video || !video.width || !video.height) throw new Error("视频流缺少有效画面尺寸");
if (!audio) throw new Error("MP4 缺少音轨，背景音乐没有成功合成");
if (Math.abs(duration - 54) > 1.5) throw new Error("视频时长不符合 54 秒分镜：" + duration);
if (fps < 24) throw new Error("帧率低于 24 FPS：" + fps);
if (video.width < 1280 || video.height < 720) throw new Error("输出分辨率低于 720p：" + video.width + "x" + video.height);

console.log("视频验收通过");
console.log("文件：" + videoPath);
console.log("大小：" + (stat.size / 1024 / 1024).toFixed(2) + " MB");
console.log("时长：" + duration.toFixed(2) + " 秒");
console.log("分辨率：" + video.width + "x" + video.height);
console.log("帧率：" + fps.toFixed(2) + " FPS");
