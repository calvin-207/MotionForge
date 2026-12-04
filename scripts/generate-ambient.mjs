import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const output = resolve("projects/math-angle/assets/ambient-bed.mp3");
mkdirSync(dirname(output), { recursive: true });

const source = "aevalsrc=0.045*sin(2*PI*130.81*t)+0.032*sin(2*PI*164.81*t)+0.025*sin(2*PI*196*t)+0.014*sin(2*PI*261.63*t):s=44100:d=54";
const result = spawnSync("ffmpeg", [
  "-hide_banner", "-loglevel", "error", "-y",
  "-f", "lavfi", "-i", source,
  "-af", "lowpass=f=1800,tremolo=f=0.12:d=0.25,afade=t=in:st=0:d=1.5,afade=t=out:st=51:d=3",
  "-c:a", "libmp3lame", "-b:a", "96k", "-ar", "44100",
  output
], { stdio: "inherit" });

if (result.error) throw result.error;
if (result.status !== 0) throw new Error("FFmpeg 生成环境音乐失败，退出码：" + result.status);
console.log("已生成 54 秒原创柔和氛围音乐：" + output);
