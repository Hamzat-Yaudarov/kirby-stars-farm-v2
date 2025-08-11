import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Dice6, Trophy } from 'lucide-react';
import type { Lottery } from '@shared/types';

interface LotteriesManagementProps {
  adminKey: string;
}

export function LotteriesManagement({ adminKey }: LotteriesManagementProps) {
  const [lotteries, setLotteries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchLotteries();
  }, []);

  const fetchLotteries = async () => {
    try {
      const response = await fetch('/api/admin/lotteries', {
        headers: { 'X-Admin-Key': adminKey }
      });
      const data = await response.json();
      
      if (data.success) {
        setLotteries(data.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const createLottery = async (lotteryData: any) => {
    try {
      const response = await fetch('/api/admin/lotteries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': adminKey
        },
        body: JSON.stringify(lotteryData)
      });

      if (response.ok) {
        fetchLotteries();
        setDialogOpen(false);
      }
    } catch (error) {
      console.error('Error creating lottery:', error);
    }
  };

  const completeLottery = async (id: number) => {
    // Простая реализация - в реальном проекте нужна более сложная логика
    try {
      const response = await fetch(`/api/admin/lotteries/${id}/complete`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': adminKey
        },
        body: JSON.stringify({
          winners: [] // Здесь должна быть логика выбора победителей
        })
      });

      if (response.ok) {
        fetchLotteries();
      }
    } catch (error) {
      console.error('Error completing lottery:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Dice6 className="h-5 w-5" />
              Управление лотереями
            </CardTitle>
            <CardDescription>
              Создавайте и управляйте лотереями
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Создать лотерею
              </Button>
            </DialogTrigger>
            <DialogContent>
              <LotteryForm onSave={createLottery} onCancel={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Название</TableHead>
                <TableHead>Цена билета</TableHead>
                <TableHead>Билеты</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Загрузка...</TableCell>
                </TableRow>
              ) : lotteries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Лотереи не найдены</TableCell>
                </TableRow>
              ) : (
                lotteries.map((lottery) => (
                  <TableRow key={lottery.id}>
                    <TableCell>
                      <div className="font-medium">{lottery.title}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{lottery.ticket_price} ⭐</Badge>
                    </TableCell>
                    <TableCell>
                      {lottery.tickets_sold || 0} / {lottery.total_tickets}
                    </TableCell>
                    <TableCell>
                      <Badge variant={lottery.status === 'active' ? 'default' : 'secondary'}>
                        {lottery.status === 'active' ? 'Активна' : lottery.status === 'completed' ? 'Завершена' : 'Отменена'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {lottery.status === 'active' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => completeLottery(lottery.id)}
                        >
                          <Trophy className="h-4 w-4 mr-1" />
                          Завершить
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

interface LotteryFormProps {
  onSave: (data: any) => void;
  onCancel: () => void;
}

function LotteryForm({ onSave, onCancel }: LotteryFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    ticket_price: 10,
    total_tickets: 100,
    bot_commission_percent: 10,
    winner_selection: 'automatic',
    end_date: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Создать лотерею</DialogTitle>
        <DialogDescription>Заполните данные лотереи</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">Название</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Описание</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ticket_price">Цена билета</Label>
            <Input
              id="ticket_price"
              type="number"
              min="1"
              value={formData.ticket_price}
              onChange={(e) => setFormData({ ...formData, ticket_price: Number(e.target.value) })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="total_tickets">Всего билетов</Label>
            <Input
              id="total_tickets"
              type="number"
              min="1"
              value={formData.total_tickets}
              onChange={(e) => setFormData({ ...formData, total_tickets: Number(e.target.value) })}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bot_commission_percent">Комиссия бота (%)</Label>
          <Input
            id="bot_commission_percent"
            type="number"
            min="0"
            max="100"
            value={formData.bot_commission_percent}
            onChange={(e) => setFormData({ ...formData, bot_commission_percent: Number(e.target.value) })}
            required
          />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Отмена
          </Button>
          <Button type="submit">Создать</Button>
        </DialogFooter>
      </form>
    </>
  );
}
