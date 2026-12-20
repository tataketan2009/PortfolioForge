import "dotenv/config";
import { HyperAgent } from "@hyperbrowser/agent";

async function runVisualQA() {
  const agent = new HyperAgent({
    llm: {
      provider: "gemini",
      model: "gemini-2.5-flash",
    },
  });

  try {
    const page = await agent.newPage();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("http://127.0.0.1:3000/studio");

    const desktopCheck = await page.ai(
      "Click 'Try fictional example'. Switch through Cobalt Studio, Editorial Paper, and Red Signal. Report any broken images, clipped headings, overlapping elements, or navigation links that fail to render.",
      { enableVisualMode: true }
    );
    console.log("Desktop QA:", desktopCheck.output);

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileCheck = await page.ai(
      "Check the current portfolio preview on mobile width for horizontal overflow, cut-off text, or invisible scroll-reveal sections.",
      { enableVisualMode: true }
    );
    console.log("Mobile QA:", mobileCheck.output);
  } finally {
    await agent.closeAgent();
  }
}

runVisualQA().catch((err) => {
  console.error(err);
  process.exit(1);
});
