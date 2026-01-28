import { NextResponse } from "next/server"
import { avitoClient } from "@/lib/avito-client"
import { telegramClient } from "@/lib/telegram-client"

// Храним обработанные сообщения
const processedChats = new Set<string>()

// Безопасное извлечение данных из объекта чата Avito
function extractChatData(chat: Record<string, unknown>) {
  // Получаем данные пользователя
  const users = chat.users as Array<Record<string, unknown>> | undefined
  const user = users?.[0] || chat.user as Record<string, unknown> | undefined
  const customerName = (user?.name as string) || (user?.public_user_profile as Record<string, unknown>)?.name as string || "Клиент"
  
  // Получаем данные о последнем сообщении
  const lastMessage = chat.last_message as Record<string, unknown> | undefined
  const messageContent = lastMessage?.content as Record<string, unknown> | undefined
  const messageText = (messageContent?.text as string) || (lastMessage?.text as string) || "[Сообщение]"
  const messageId = (lastMessage?.id as string) || String(Date.now())
  const messageDirection = (lastMessage?.direction as string) || "in"
  const isRead = (lastMessage?.isRead as boolean) || (lastMessage?.is_read as boolean) || false
  
  // Получаем данные контекста (объявления)
  const context = chat.context as Record<string, unknown> | undefined
  const contextValue = context?.value as Record<string, unknown> | undefined
  const item = contextValue || context || {}
  const itemTitle = (item.title as string) || (item.subject as string) || "Объявление"
  const itemPrice = (item.price_string as string) || (item.price as string) || ""
  const itemUrl = (item.url as string) || (item.item_url as string) || `https://avito.ru`
  const images = (item.images as Array<Record<string, unknown>>) || []
  const imageUrl = (images[0]?.main as string) || (images[0]?.url as string) || null
  
  const chatId = (chat.id as string) || "unknown"
  
  return {
    customerName,
    messageText,
    messageId,
    messageDirection,
    isRead,
    itemTitle,
    itemPrice,
    itemUrl,
    imageUrl,
    chatId,
  }
}

export async function GET() {
  try {
    // Получаем только непрочитанные чаты
    const chatsResponse = await avitoClient.getChats(true)
    const newLeadsCount = { sent: 0, errors: 0, skipped: 0 }
    
    // Логируем для отладки структуру первого чата
    if (chatsResponse.chats?.length > 0) {
      console.log("[v0] Структура чата Avito:", JSON.stringify(chatsResponse.chats[0], null, 2))
    }

    const chats = chatsResponse.chats || []
    
    for (const chat of chats) {
      try {
        const data = extractChatData(chat as Record<string, unknown>)
        
        // Проверяем, что это входящее непрочитанное сообщение
        if (data.messageDirection !== "in" || data.isRead) {
          newLeadsCount.skipped++
          continue
        }
        
        // Формируем уникальный ключ
        const messageKey = `${data.chatId}-${data.messageId}`
        
        // Пропускаем уже обработанные
        if (processedChats.has(messageKey)) {
          newLeadsCount.skipped++
          continue
        }

        // Формируем сообщение
        const message = telegramClient.formatNewLeadMessage({
          customerName: data.customerName,
          itemTitle: data.itemTitle,
          itemPrice: data.itemPrice,
          itemUrl: data.itemUrl,
          messageText: data.messageText,
          chatId: data.chatId,
        })

        // Отправляем
        if (data.imageUrl) {
          await telegramClient.sendPhoto(data.imageUrl, message)
        } else {
          await telegramClient.sendMessage(message)
        }

        // Помечаем как обработанное
        processedChats.add(messageKey)
        newLeadsCount.sent++

        // Ограничиваем размер кэша
        if (processedChats.size > 1000) {
          const firstKey = processedChats.values().next().value
          if (firstKey) processedChats.delete(firstKey)
        }
      } catch (chatError) {
        console.error(`Ошибка обработки чата:`, chatError)
        newLeadsCount.errors++
      }
    }

    return NextResponse.json({
      success: true,
      message: `Проверка завершена`,
      stats: {
        totalChats: chats.length,
        sentNotifications: newLeadsCount.sent,
        skipped: newLeadsCount.skipped,
        errors: newLeadsCount.errors,
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Ошибка проверки Avito:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Неизвестная ошибка",
      },
      { status: 500 }
    )
  }
}

// POST endpoint для ручной проверки
export async function POST() {
  return GET()
}
