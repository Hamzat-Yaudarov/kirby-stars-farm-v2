import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Star, Gift, TrendingUp, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import type { AdminStats } from '@shared/types';

interface StatsOverviewProps {
  stats: AdminStats | null;
  onRefresh: () => void;
  detailed?: boolean;
}

export function StatsOverview({ stats, onRefresh, detailed = false }: StatsOverviewProps) {
  if (!stats) return null;

  const statCards = [
    {
      title: 'Всего пользователей',
      value: stats.total_users.toLocaleString(),
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Активных сегодня',
      value: stats.active_users_today.toLocaleString(),
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Общий баланс',
      value: `${stats.total_balance.toLocaleString()} ⭐`,
      icon: Star,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      title: 'Всего рефералов',
      value: stats.total_referrals.toLocaleString(),
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  const withdrawalCards = [
    {
      title: 'Заявок на вывод',
      value: stats.total_withdrawals_pending.toLocaleString(),
      icon: AlertCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Выводов одобрено',
      value: stats.total_withdrawals_approved.toLocaleString(),
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Заданий выполнено',
      value: stats.total_tasks_completed.toLocaleString(),
      icon: Gift,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    },
    {
      title: 'Активных за неделю',
      value: stats.active_users_week.toLocaleString(),
      icon: TrendingUp,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50'
    }
  ];

  const cardsToShow = detailed ? [...statCards, ...withdrawalCards] : statCards;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Обзор статистики</h2>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Обновить
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cardsToShow.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {stats.total_withdrawals_pending > 0 && !detailed && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2 text-orange-600">
              <AlertCircle className="h-5 w-5" />
              <span>
                Есть {stats.total_withdrawals_pending} заявок на вывод, требующих обработки
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
