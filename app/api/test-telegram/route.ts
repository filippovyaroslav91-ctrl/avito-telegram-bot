import { NextResponse } from "next/server"
import { telegramClient } from "@/lib/telegram-client"

// Тестовый endpoint для проверки работы Telegram бота
export async function GET() {
  try {
    const testMessage = `
🧪 <b>Тестовое сообщение</b>

✅ Telegram бот настроен правильно!

Это тестовое уведомление для проверки интеграции Avito → Telegram.

⏰ ${new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })}
`.trim()

    const success = await telegramClient.sendMessage(testMessage)

    if (success) {
      return NextResponse.json({
        success: true,
        message: "Тестовое сообщение отправлено в Telegram!",
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Не удалось отправить сообщение. Проверьте TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID",
        },
        { status: 500 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Неизвестная ошибка",
      },
      { status: 500 }
    )
  }
}
