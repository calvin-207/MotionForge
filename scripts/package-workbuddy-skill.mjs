import { mkdirSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const skillDir = join(root, "integrations", "workbuddy", "motionforge-producer");
const parent = dirname(skillDir);
const outputDir = join(root, "dist", "workbuddy");
const output = join(outputDir, "motionforge-producer.zip");
mkdirSync(outputDir, { recursive: true });
rmSync(output, { force: true });

let result;
if (process.platform === "win32") {
  const quote = (value) => "'" + value.replace(/'/g, "''") + "'";
  const command = "Compress-Archive -Path " + quote(join(skillDir, "*")) + " -DestinationPath " + quote(output) + " -Force";
  result = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", command], { stdio: "inherit" });
} else {
  result = spawnSync("zip", ["-qr", output, "motionforge-producer"], { cwd: parent, stdio: "inherit" });
}
if (result.error || result.status !== 0) {
  throw Error("技能 ZIP 打包失败；请确认系统已安装 zip（macOS/Linux）或 PowerShell Compress-Archive（Windows）。");
}
const size = statSync(output).size;
if (size < 1000) throw Error("技能 ZIP 异常：文件体积过小");
console.log("WorkBuddy 技能包已生成：" + output);
console.log("大小：" + size + " bytes");
