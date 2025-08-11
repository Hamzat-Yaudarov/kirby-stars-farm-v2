import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, Shield, Star, Users, ExternalLink } from "lucide-react";

export default function Index() {
  return (
    <div className="container mx-auto py-12 space-y-12">
      <div className="flex flex-col items-center space-y-8 text-center">
        <div className="flex items-center gap-3">
          <Bot className="h-12 w-12 text-blue-600" />
          <h1 className="text-4xl font-bold tracking-tight">
            KirbyStarsFarm Bot
          </h1>
        </div>
        
        <p className="text-xl text-muted-foreground max-w-2xl">
          Телеграм-бот для заработка Telegram Stars с системой рефералов, 
          заданий, питомцев и многим другим. Полностью готов к продакшену!
        </p>

        <div className="flex flex-wrap gap-2 justify-center">
          <Badge variant="outline" className="gap-1">
            <Star className="h-3 w-3" />
            Telegram Stars
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Users className="h-3 w-3" />
            Реферальная система
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Shield className="h-3 w-3" />
            Админ панель
          </Badge>
        </div>
        
        <div className="flex gap-4">
          <Button size="lg" asChild>
            <a href="https://t.me/kirbystarsfarmbot" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Открыть бота
            </a>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="/admin">
              <Shield className="h-4 w-4 mr-2" />
              Админ панель
            </a>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-600" />
              Заработок звёзд
            </CardTitle>
            <CardDescription>
              Зарабатывайте Telegram Stars через задания и рефералов
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• Ежедневные клики</li>
              <li>• Выполнение заданий</li>
              <li>• Приглашение друзей</li>
              <li>• Открытие кейсов</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Реферальная система
            </CardTitle>
            <CardDescription>
              Двухуровневая система рефералов с бонусами
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• +3 звезды за реферала 1 уровня</li>
              <li>• +0.05 звезд за реферала 2 уровня</li>
              <li>• Еженедельные рейтинги</li>
              <li>• Призы за топ позиции</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-600" />
              Админ панель
            </CardTitle>
            <CardDescription>
              Полное управление ботом через веб-интерфейс
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• Управление пользователями</li>
              <li>• Создание заданий</li>
              <li>• Промокоды и лотереи</li>
              <li>• Статистика и рассылки</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold">Готов к деплою</h2>
        <p className="text-muted-foreground">
          Проект полностью готов ��ля развертывания на VPS с PM2 или Docker
        </p>
        <div className="flex gap-4 justify-center">
          <Button variant="outline" asChild>
            <a href="/README_DEPLOY.md" target="_blank">
              Инструкция по деплою
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
