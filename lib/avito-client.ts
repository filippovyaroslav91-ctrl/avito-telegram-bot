import type {
  AvitoTokenResponse,
  AvitoChatsResponse,
  AvitoMessagesResponse,
} from "./avito-types"

class AvitoClient {
  private clientId: string
  private clientSecret: string
  private accessToken: string | null = null
  private tokenExpiry: number = 0

  constructor() {
    this.clientId = process.env.AVITO_CLIENT_ID || ""
    this.clientSecret = process.env.AVITO_CLIENT_SECRET || ""
  }

  // Получение токена доступа
  async getAccessToken(): Promise<string> {
    // Если токен ещё действителен, возвращаем его
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken
    }

    const response = await fetch("https://api.avito.ru/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: this.clientId,
        client_secret: this.clientSecret,
      }),
    })

    if (!response.ok) {
      throw new Error(`Ошибка получения токена Avito: ${response.status}`)
    }

    const data: AvitoTokenResponse = await response.json()
    this.accessToken = data.access_token
    // Обновляем токен за 5 минут до истечения
    this.tokenExpiry = Date.now() + (data.expires_in - 300) * 1000

    return this.accessToken
  }

  // Получение ID пользователя Avito
  async getUserId(): Promise<number> {
    const token = await this.getAccessToken()

    const response = await fetch("https://api.avito.ru/core/v1/accounts/self", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error(`Ошибка получения профиля: ${response.status}`)
    }

    const data = await response.json()
    return data.id
  }

  // Получение списка чатов
  async getChats(unreadOnly: boolean = false): Promise<AvitoChatsResponse> {
    const token = await this.getAccessToken()
    const userId = await this.getUserId()

    const params = new URLSearchParams({
      unread_only: unreadOnly.toString(),
      limit: "50",
    })

    const response = await fetch(
      `https://api.avito.ru/messenger/v2/accounts/${userId}/chats?${params}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error(`Ошибка получения чатов: ${response.status}`)
    }

    return response.json()
  }

  // Получение сообщений из конкретного чата
  async getChatMessages(chatId: string): Promise<AvitoMessagesResponse> {
    const token = await this.getAccessToken()
    const userId = await this.getUserId()

    const response = await fetch(
      `https://api.avito.ru/messenger/v3/accounts/${userId}/chats/${chatId}/messages/`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error(`Ошибка получения сообщений: ${response.status}`)
    }

    return response.json()
  }

  // Пометить сообщение как прочитанное
  async markAsRead(chatId: string): Promise<void> {
    const token = await this.getAccessToken()
    const userId = await this.getUserId()

    await fetch(
      `https://api.avito.ru/messenger/v1/accounts/${userId}/chats/${chatId}/read`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
  }
}

export const avitoClient = new AvitoClient()
