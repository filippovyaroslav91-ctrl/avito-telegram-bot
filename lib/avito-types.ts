// Типы для Avito API

export interface AvitoTokenResponse {
  access_token: string
  expires_in: number
  token_type: string
}

export interface AvitoChat {
  id: string
  created: number
  updated: number
  user: {
    id: number
    name: string
    public_user_profile?: {
      url: string
    }
  }
  context: {
    type: string
    value: {
      id: number
      title: string
      price_string: string
      url: string
      images?: Array<{
        main: string
      }>
    }
  }
  last_message?: {
    id: string
    author_id: number
    created: number
    content: {
      text?: string
    }
    type: string
    direction: string
    isRead: boolean
  }
}

export interface AvitoChatsResponse {
  chats: AvitoChat[]
  meta: {
    total: number
    limit: number
    offset: number
  }
}

export interface AvitoMessage {
  id: string
  author_id: number
  created: number
  content: {
    text?: string
    image?: {
      url: string
    }
  }
  type: string
  direction: string
  isRead: boolean
}

export interface AvitoMessagesResponse {
  messages: AvitoMessage[]
  meta: {
    total: number
    limit: number
    offset: number
  }
}
