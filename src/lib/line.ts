import { Attendance } from "@/types";

const CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN;
const GROUP_CHAT_ID = process.env.Group_chat_id;

export async function sendLineSummary(attendances: Attendance[], period: "morning" | "afternoon") {
  if (!CHANNEL_ACCESS_TOKEN || !GROUP_CHAT_ID) {
    console.error("Missing Line credentials");
    return;
  }

  const periodText = period === "morning" ? "ภาคเช้า" : "ภาคบ่าย";
  const today = new Date().toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Chunk attendances into pages of 15
  const chunkSize = 15;
  const chunks: Attendance[][] = [];
  for (let i = 0; i < attendances.length; i += chunkSize) {
    chunks.push(attendances.slice(i, i + chunkSize));
  }

  // Max 12 bubbles per carousel according to Line API limits
  const carouselChunks: Attendance[][][] = [];
  for (let i = 0; i < chunks.length; i += 10) { // Using 10 bubbles per carousel for safety
    carouselChunks.push(chunks.slice(i, i + 10));
  }

  for (const [carouselIndex, carousel] of carouselChunks.entries()) {
    const bubbles = carousel.map((chunk, bubbleIndex) => {
      const pageNum = carouselIndex * 10 + bubbleIndex + 1;
      return {
        type: "bubble",
        header: {
          type: "box",
          layout: "vertical",
          contents: [
            {
              type: "text",
              text: `สรุปรายชื่อผู้เข้าร่วม (${periodText})`,
              weight: "bold",
              size: "lg",
              color: "#1DB446",
            },
            {
              type: "text",
              text: `${today} - หน้าที่ ${pageNum}`,
              size: "xs",
              color: "#aaaaaa",
            },
          ],
        },
        body: {
          type: "box",
          layout: "vertical",
          contents: chunk.map((att, idx) => ({
            type: "box",
            layout: "horizontal",
            contents: [
              {
                type: "text",
                text: `${(pageNum - 1) * chunkSize + idx + 1}.`,
                size: "sm",
                flex: 1,
                color: "#666666",
              },
              {
                type: "text",
                text: att.name,
                size: "sm",
                flex: 6,
                weight: "bold",
              },
              {
                type: "text",
                text: att.time,
                size: "xs",
                flex: 3,
                align: "end",
                color: "#999999",
              },
            ],
            margin: "sm",
          })),
        },
      };
    });

    const payload = {
      to: GROUP_CHAT_ID,
      messages: [
        {
          type: "flex",
          altText: `รายงานการเข้าเรียน ${periodText} (${today})`,
          contents: {
            type: "carousel",
            contents: bubbles,
          },
        },
      ],
    };

    const response = await fetch("https://api.line.me/v2/bot/message/push", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${CHANNEL_ACCESS_TOKEN}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error(`Line API Error: ${error}`);
      throw new Error(`Line API Error: ${error}`);
    }
  }
}
