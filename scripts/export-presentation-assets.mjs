import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { chromium, devices } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outputDir = path.join(rootDir, "presentation-assets");
const baseUrl = "http://127.0.0.1:4173";
const appName = "Booked";
const appSlug = "booked";

const mobileDevice = devices["iPhone 13"];

const captures = [
  {
    name: `${appSlug}-home-foodie.png`,
    url: `${baseUrl}/?persona=foodie&screen=home`,
  },
  {
    name: `${appSlug}-opportunities-foodie.png`,
    url: `${baseUrl}/?persona=foodie&screen=opportunities`,
  },
  {
    name: `${appSlug}-swap-foodie.png`,
    url: `${baseUrl}/?persona=foodie&screen=swap`,
  },
  {
    name: `${appSlug}-preferences-vip.png`,
    url: `${baseUrl}/?persona=vip&screen=preferences`,
  },
  {
    name: `${appSlug}-dine-with-foodie.png`,
    url: `${baseUrl}/?persona=foodie&screen=sources`,
  },
  {
    name: `${appSlug}-vacation-new-york.png`,
    url: `${baseUrl}/?persona=foodie&screen=trips&tripDestination=New%20York&tripStart=2026-05-15&tripEnd=2026-05-18`,
  },
  {
    name: `${appSlug}-persona-casual.png`,
    url: `${baseUrl}/?persona=casual&screen=home`,
  },
  {
    name: `${appSlug}-persona-foodie.png`,
    url: `${baseUrl}/?persona=foodie&screen=home`,
  },
  {
    name: `${appSlug}-persona-vip.png`,
    url: `${baseUrl}/?persona=vip&screen=home`,
  },
  {
    name: `${appSlug}-upcoming-vip.png`,
    url: `${baseUrl}/?persona=vip&screen=upcoming&booked=1`,
  },
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer(url, attempts = 50) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {
      // ignore and retry
    }

    await sleep(500);
  }

  throw new Error(`Server did not become ready at ${url}`);
}

async function main() {
  await mkdir(outputDir, { recursive: true });

  const server = spawn(
    "npm",
    ["run", "dev", "--", "--host", "127.0.0.1", "--port", "4173"],
    {
      cwd: rootDir,
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        BROWSER: "none",
      },
    },
  );

  let serverLogs = "";
  server.stdout.on("data", (chunk) => {
    serverLogs += chunk.toString();
  });
  server.stderr.on("data", (chunk) => {
    serverLogs += chunk.toString();
  });

  try {
    await waitForServer(baseUrl);

    const browser = await chromium.launch({
      headless: true,
    });
    const context = await browser.newContext({
      ...mobileDevice,
      viewport: { width: 430, height: 932 },
    });
    const page = await context.newPage();

    for (const capture of captures) {
      await page.goto(capture.url, { waitUntil: "networkidle" });
      await page.waitForTimeout(350);
      await page.addStyleTag({
        content: `
          .bottom-nav { display: none !important; }
          .app-shell { padding-bottom: 24px !important; }
        `,
      });
      await page.screenshot({
        path: path.join(outputDir, capture.name),
        fullPage: true,
      });
    }

    await browser.close();

    const manifestLines = [
      `# ${appName} Presentation Assets`,
      "",
      ...captures.map((capture) => `- ${capture.name}`),
      "",
      "Generated with `npm run presentation:export`.",
    ];

    await writeFile(
      path.join(outputDir, "README.md"),
      `${manifestLines.join("\n")}\n`,
      "utf8",
    );
  } catch (error) {
    console.error(serverLogs);
    throw error;
  } finally {
    server.kill("SIGTERM");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
