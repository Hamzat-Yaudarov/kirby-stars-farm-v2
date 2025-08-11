import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CheckCircle, XCircle, DollarSign, ExternalLink } from 'lucide-react';
import type { Withdrawal } from '@shared/types';

interface WithdrawalsManagementProps {
  adminKey: string;
}

export function WithdrawalsManagement({ adminKey }: WithdrawalsManagementProps) {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null);

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    try {
      const response = await fetch('/api/admin/withdrawals', {
        headers: { 'X-Admin-Key': adminKey }
      });
      const data = await response.json();
      
      if (data.success) {
        setWithdrawals(data.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const approveWithdrawal = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/withdrawals/${id}/approve`, {
        method: 'PATCH',
        headers: { 'X-Admin-Key': adminKey }
      });

      if (response.ok) {
        fetchWithdrawals();
      }
    } catch (error) {
      console.error('Error approving withdrawal:', error);
    }
  };

  const rejectWithdrawal = async (id: number, reason: string) => {
    try {
      const response = await fetch(`/api/admin/withdrawals/${id}/reject`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': adminKey
        },
        body: JSON.stringify({ reason })
      });

      if (response.ok) {
        fetchWithdrawals();
        setRejectDialogOpen(false);
        setSelectedWithdrawal(null);
      }
    } catch (error) {
      console.error('Error rejecting withdrawal:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Ожидает</Badge>;
      case 'approved':
        return <Badge variant="default" className="bg-green-600">Одобрен</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Отклонен</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');
  const processedWithdrawals = withdrawals.filter(w => w.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Pending withdrawals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Заявки на вывод ({pendingWithdrawals.length})
          </CardTitle>
          <CardDescription>
            Заявки, требующие обработки
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Пользователь</TableHead>
                  <TableHead>Сумма</TableHead>
                  <TableHead>Дата заявки</TableHead>
                  <TableHead>Контакт</TableHead>
                  <TableHead>Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingWithdrawals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      Нет заявок на рассмотрении
                    </TableCell>
                  </TableRow>
                ) : (
                  pendingWithdrawals.map((withdrawal) => (
                    <TableRow key={withdrawal.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {withdrawal.first_name} {withdrawal.last_name}
                          </div>
                          {withdrawal.username && (
                            <div className="text-sm text-muted-foreground">
                              @{withdrawal.username}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {withdrawal.amount} ⭐
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(withdrawal.requested_at)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                        >
                          <a
                            href={`https://t.me/${withdrawal.username || withdrawal.telegram_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-4 w-4 mr-1" />
                            Написать
                          </a>
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600"
                            onClick={() => approveWithdrawal(withdrawal.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Одобрить
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600"
                            onClick={() => {
                              setSelectedWithdrawal(withdrawal);
                              setRejectDialogOpen(true);
                            }}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Отклонить
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Processed withdrawals */}
      <Card>
        <CardHeader>
          <CardTitle>История выводов</CardTitle>
          <CardDescription>
            Обработанные заявки на вывод
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Пользователь</TableHead>
                  <TableHead>Сумма</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead>Дата заявки</TableHead>
                  <TableHead>Дата обработки</TableHead>
                  <TableHead>Причина отклонения</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">Загрузк��...</TableCell>
                  </TableRow>
                ) : processedWithdrawals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      История пуста
                    </TableCell>
                  </TableRow>
                ) : (
                  processedWithdrawals.map((withdrawal) => (
                    <TableRow key={withdrawal.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {withdrawal.first_name} {withdrawal.last_name}
                          </div>
                          {withdrawal.username && (
                            <div className="text-sm text-muted-foreground">
                              @{withdrawal.username}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {withdrawal.amount} ⭐
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(withdrawal.status)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(withdrawal.requested_at)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {withdrawal.processed_at ? formatDate(withdrawal.processed_at) : '-'}
                      </TableCell>
                      <TableCell>
                        {withdrawal.rejection_reason ? (
                          <span className="text-sm text-red-600">
                            {withdrawal.rejection_reason}
                          </span>
                        ) : (
                          '-'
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

      {/* Reject dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Отклонить заявку на вывод</DialogTitle>
            <DialogDescription>
              Укажите причину отклонения. Средства будут возвращены пользователю.
            </DialogDescription>
          </DialogHeader>
          <RejectForm
            withdrawal={selectedWithdrawal}
            onSubmit={(reason) => rejectWithdrawal(selectedWithdrawal?.id, reason)}
            onCancel={() => setRejectDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface RejectFormProps {
  withdrawal: any;
  onSubmit: (reason: string) => void;
  onCancel: () => void;
}

function RejectForm({ withdrawal, onSubmit, onCancel }: RejectFormProps) {
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim()) {
      onSubmit(reason.trim());
    }
  };

  if (!withdrawal) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 bg-muted rounded-lg">
        <div className="text-sm">
          <div><strong>Пользователь:</strong> {withdrawal.first_name} {withdrawal.last_name}</div>
          <div><strong>Сумма:</strong> {withdrawal.amount} ⭐</div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="reason">Причина отклонения</Label>
        <Textarea
          id="reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Опишите причину отклонения заявки..."
          rows={3}
          required
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" variant="destructive">
          Отклонить заявку
        </Button>
      </DialogFooter>
    </form>
  );
}
