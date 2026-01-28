"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CheckCircle2, Loader2, MessageSquare, Send, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface CheckResult {
  success: boolean
  message?: string
  error?: string
  stats?: {
    totalChats: number
    sentNotifications: number
    errors: number
  }
  timestamp?: string
}

export default function AvitoTelegramDashboard() {
  const [isTestingTelegram, setIsTestingTelegram] = useState(false)
  const [isCheckingAvito, setIsCheckingAvito] = useState(false)
  const [telegramResult, setTelegramResult] = useState<CheckResult | null>(null)
  const [avitoResult, setAvitoResult] = useState<CheckResult | null>(null)

  const testTelegram = async () => {
    setIsTestingTelegram(true)
    setTelegramResult(null)

    try {
      const response = await fetch("/api/test-telegram")
      const data = await response.json()
      setTelegramResult(data)
    } catch {
      setTelegramResult({
        success: false,
        error: "Ошибка соединения с сервером",
      })
    } finally {
      setIsTestingTelegram(false)
    }
  }

  const checkAvito = async () => {
    setIsCheckingAvito(true)
    setAvitoResult(null)

    try {
      const response = await fetch("/api/check-avito")
      const data = await response.json()
      setAvitoResult(data)
    } catch {
      setAvitoResult({
        success: false,
        error: "Ошибка соединения с сервером",
      })
    } finally {
      setIsCheckingAvito(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-10 px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Avito → Telegram
          </h1>
          <p className="text-muted-foreground">
            Интеграция для получения уведомлений о заявках с Avito в Telegram
          </p>
        </div>

        {/* Status Cards */}
        <div className="grid gap-6 md:grid-cols-2 mb-8">
          {/* Telegram Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5 text-blue-500" />
                Telegram Bot
              </CardTitle>
              <CardDescription>
                Проверьте работу Telegram бота
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={testTelegram}
                disabled={isTestingTelegram}
                className="w-full"
              >
                {isTestingTelegram ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Отправка...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Отправить тестовое сообщение
                  </>
                )}
              </Button>

              {telegramResult && (
                <Alert variant={telegramResult.success ? "default" : "destructive"}>
                  {telegramResult.success ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {telegramResult.success ? "Успешно!" : "Ошибка"}
                  </AlertTitle>
                  <AlertDescription>
                    {telegramResult.success
                      ? "Проверьте Telegram — сообщение отправлено!"
                      : telegramResult.error}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Avito Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-green-500" />
                Проверка Avito
              </CardTitle>
              <CardDescription>
                Проверить новые сообщения на Avito
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={checkAvito}
                disabled={isCheckingAvito}
                variant="outline"
                className="w-full bg-transparent"
              >
                {isCheckingAvito ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Проверка...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Проверить сейчас
                  </>
                )}
              </Button>

              {avitoResult && (
                <Alert variant={avitoResult.success ? "default" : "destructive"}>
                  {avitoResult.success ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {avitoResult.success ? "Проверка завершена" : "Ошибка"}
                  </AlertTitle>
                  <AlertDescription>
                    {avitoResult.success && avitoResult.stats ? (
                      <div className="space-y-1 mt-2">
                        <p>Чатов проверено: {avitoResult.stats.totalChats}</p>
                        <p>Уведомлений отправлено: {avitoResult.stats.sentNotifications}</p>
                        {avitoResult.stats.errors > 0 && (
                          <p className="text-destructive">
                            Ошибок: {avitoResult.stats.errors}
                          </p>
                        )}
                      </div>
                    ) : (
                      avitoResult.error
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Настройка</CardTitle>
            <CardDescription>
              Необходимые переменные окружения
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid gap-3">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <code className="text-sm font-mono">TELEGRAM_BOT_TOKEN</code>
                  <Badge variant="outline">Обязательно</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <code className="text-sm font-mono">TELEGRAM_CHAT_ID</code>
                  <Badge variant="outline">Обязательно</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <code className="text-sm font-mono">AVITO_CLIENT_ID</code>
                  <Badge variant="outline">Обязательно</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <code className="text-sm font-mono">AVITO_CLIENT_SECRET</code>
                  <Badge variant="outline">Обязательно</Badge>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-semibold mb-2">Автоматическая проверка</h4>
                <p className="text-sm text-muted-foreground">
                  Для автоматической проверки настройте cron-задачу, которая будет 
                  вызывать <code className="bg-muted px-1 rounded">/api/check-avito</code> каждые 
                  1-5 минут. Это можно сделать через Vercel Cron Jobs или внешний сервис.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground mt-8">
          Интеграция Avito → Telegram • Уведомления о новых заявках
        </p>
      </div>
    </div>
  )
}
