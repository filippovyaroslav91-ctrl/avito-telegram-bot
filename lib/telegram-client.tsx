class TelegramClient {
  private botToken: string
  private chatId: string
  private baseUrl: string

  constructor() {
    this.botToken = process.env.TELEGRAM_BOT_TOKEN || ""
    this.chatId = process.env.TELEGRAM_CHAT_ID || ""
    this.baseUrl = `https://api.telegram.org/bot${this.botToken}`
  }

  // Отправка текстового сообщения
  async sendMessage(text: string, parseMode: "HTML" | "Markdown" = "HTML"): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/sendMessage`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: this.chatId,
          text: text,
          parse_mode: parseMode,
          disable_web_page_preview: false,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        console.error("Ошибка отправки в Telegram:", error)
        return false
      }

      return true
    } catch (error) {
      console.error("Ошибка отправки в Telegram:", error)
      return false
    }
  }

  // Отправка фото с подписью
  async sendPhoto(photoUrl: string, caption: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/sendPhoto`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: this.chatId,
          photo: photoUrl,
          caption: caption,
          parse_mode: "HTML",
        }),
      })

      return response.ok
    } catch (error) {
      console.error("Ошибка отправки фото в Telegram:", error)
      return false
    }
  }

  // Форматирование сообщения о новой заявке
  formatNewLeadMessage(data: {
    customerName: string
    itemTitle: string
    itemPrice: string
    itemUrl: string
    messageText: string
    chatId: string
  }): string {
    return `
🔔 <b>Новая заявка с Avito!</b>

👤 <b>Клиент:</b> ${this.escapeHtml(data.customerName)}

📦 <b>Объявление:</b>
${this.escapeHtml(data.itemTitle)}
💰 ${this.escapeHtml(data.itemPrice)}

💬 <b>Сообщение:</b>
${this.escapeHtml(data.messageText)}

🔗 <a href="${data.itemUrl}">Открыть объявление</a>
🔗 <a href="https://www.avito.ru/profile/messenger/channel/${data.chatId}">Открыть чат</a>

⏰ ${new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })}
`.trim()
  }

  // Экранирование HTML-символов
  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
  }
}

export const telegramClient = new TelegramClient()
