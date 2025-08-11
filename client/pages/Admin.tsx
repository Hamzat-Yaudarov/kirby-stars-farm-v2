import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Star, Gift, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import type { AdminStats } from '@shared/types';

import { StatsOverview } from '@/components/admin/StatsOverview';
import { UsersManagement } from '@/components/admin/UsersManagement';
import { PromocodesManagement } from '@/components/admin/PromocodesManagement';
import { TasksManagement } from '@/components/admin/TasksManagement';
import { LotteriesManagement } from '@/components/admin/LotteriesManagement';
import { RequiredChannelsManagement } from '@/components/admin/RequiredChannelsManagement';
import { PetsManagement } from '@/components/admin/PetsManagement';
import { WithdrawalsManagement } from '@/components/admin/WithdrawalsManagement';
import { BroadcastsManagement } from '@/components/admin/BroadcastsManagement';

const ADMIN_KEY = 'admin123'; // В продакшене использовать настоящую аутентификацию

export default function Admin() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats', {
        headers: { 'X-Admin-Key': ADMIN_KEY }
      });
      const data = await response.json();
      
      if (data.success) {
        setStats(data.data);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Ошибка загрузки статистики');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Загрузка...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Админ панель KirbyStarsFarm</h1>
          <p className="text-muted-foreground">Управление телеграм-ботом</p>
        </div>
        <Badge variant="outline" className="text-green-600">
          <CheckCircle className="h-4 w-4 mr-1" />
          Бот активен
        </Badge>
      </div>

      <StatsOverview stats={stats} onRefresh={fetchStats} />

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-9">
          <TabsTrigger value="users">Пользователи</TabsTrigger>
          <TabsTrigger value="promocodes">Промокоды</TabsTrigger>
          <TabsTrigger value="tasks">Задания</TabsTrigger>
          <TabsTrigger value="lotteries">Лотереи</TabsTrigger>
          <TabsTrigger value="channels">Каналы</TabsTrigger>
          <TabsTrigger value="pets">Питомцы</TabsTrigger>
          <TabsTrigger value="withdrawals">Выводы</TabsTrigger>
          <TabsTrigger value="broadcasts">Рассылки</TabsTrigger>
          <TabsTrigger value="stats">Статистика</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <UsersManagement adminKey={ADMIN_KEY} />
        </TabsContent>

        <TabsContent value="promocodes">
          <PromocodesManagement adminKey={ADMIN_KEY} />
        </TabsContent>

        <TabsContent value="tasks">
          <TasksManagement adminKey={ADMIN_KEY} />
        </TabsContent>

        <TabsContent value="lotteries">
          <LotteriesManagement adminKey={ADMIN_KEY} />
        </TabsContent>

        <TabsContent value="channels">
          <RequiredChannelsManagement adminKey={ADMIN_KEY} />
        </TabsContent>

        <TabsContent value="pets">
          <PetsManagement adminKey={ADMIN_KEY} />
        </TabsContent>

        <TabsContent value="withdrawals">
          <WithdrawalsManagement adminKey={ADMIN_KEY} />
        </TabsContent>

        <TabsContent value="broadcasts">
          <BroadcastsManagement adminKey={ADMIN_KEY} />
        </TabsContent>

        <TabsContent value="stats">
          <div className="space-y-6">
            <StatsOverview stats={stats} onRefresh={fetchStats} detailed />
            
            <Card>
              <CardHeader>
                <CardTitle>Дополнительная статистика</CardTitle>
                <CardDescription>
                  Детальная информация о работе бота
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {((stats?.active_users_today || 0) / (stats?.total_users || 1) * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Активность сегодня</div>
                  </div>
                  
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {((stats?.active_users_week || 0) / (stats?.total_users || 1) * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Активность за неделю</div>
                  </div>
                  
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {(stats?.total_balance || 0).toFixed(1)}
                    </div>
                    <div className="text-sm text-muted-foreground">Средний баланс</div>
                  </div>
                  
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {((stats?.total_referrals || 0) / (stats?.total_users || 1)).toFixed(1)}
                    </div>
                    <div className="text-sm text-muted-foreground">Рефералов на пользователя</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
