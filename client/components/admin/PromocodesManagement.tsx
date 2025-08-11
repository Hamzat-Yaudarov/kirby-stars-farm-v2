import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Ticket, Edit, Trash2, Copy } from 'lucide-react';
import type { Promocode } from '@shared/types';

interface PromocodesManagementProps {
  adminKey: string;
}

export function PromocodesManagement({ adminKey }: PromocodesManagementProps) {
  const [promocodes, setPromocodes] = useState<Promocode[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPromocode, setEditingPromocode] = useState<Promocode | null>(null);

  useEffect(() => {
    fetchPromocodes();
  }, []);

  const fetchPromocodes = async () => {
    try {
      const response = await fetch('/api/admin/promocodes', {
        headers: { 'X-Admin-Key': adminKey }
      });
      const data = await response.json();
      
      if (data.success) {
        setPromocodes(data.data);
      }
    } catch (error) {
      console.error('Error fetching promocodes:', error);
    } finally {
      setLoading(false);
    }
  };

  const savePromocode = async (promocodeData: Partial<Promocode>) => {
    try {
      const url = editingPromocode 
        ? `/api/admin/promocodes/${editingPromocode.id}`
        : '/api/admin/promocodes';
      
      const response = await fetch(url, {
        method: editingPromocode ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': adminKey
        },
        body: JSON.stringify(promocodeData)
      });

      if (response.ok) {
        fetchPromocodes();
        setDialogOpen(false);
        setEditingPromocode(null);
      }
    } catch (error) {
      console.error('Error saving promocode:', error);
    }
  };

  const deletePromocode = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/promocodes/${id}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Key': adminKey }
      });

      if (response.ok) {
        fetchPromocodes();
      }
    } catch (error) {
      console.error('Error deleting promocode:', error);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Ticket className="h-5 w-5" />
              Уп��авление промокодами
            </CardTitle>
            <CardDescription>
              Создавайте и управляйте промокодами для пользователей
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingPromocode(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Создать промокод
              </Button>
            </DialogTrigger>
            <DialogContent>
              <PromocodeForm
                promocode={editingPromocode}
                onSave={savePromocode}
                onCancel={() => setDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Код</TableHead>
                <TableHead>Награда</TableHead>
                <TableHead>Использований</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Создан</TableHead>
                <TableHead>Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    Загрузка...
                  </TableCell>
                </TableRow>
              ) : promocodes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    Промокоды не найдены
                  </TableCell>
                </TableRow>
              ) : (
                promocodes.map((promocode) => (
                  <TableRow key={promocode.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <code className="bg-muted px-2 py-1 rounded text-sm">
                          {promocode.code}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(promocode.code)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {promocode.reward} ⭐
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {promocode.used_count}
                        {promocode.usage_limit && ` / ${promocode.usage_limit}`}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={promocode.is_active ? 'default' : 'secondary'}>
                        {promocode.is_active ? 'Активен' : 'Неактивен'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(promocode.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingPromocode(promocode)}
                            >
                              <Edit className="h-4 w-4" />
                              Изменить
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <PromocodeForm
                              promocode={promocode}
                              onSave={savePromocode}
                              onCancel={() => setEditingPromocode(null)}
                            />
                          </DialogContent>
                        </Dialog>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" className="text-red-600">
                              <Trash2 className="h-4 w-4" />
                              Удалить
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Удалить промокод?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Это действие нельзя отменить. Промокод будет удален навсегда.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Отмена</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deletePromocode(promocode.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Удалить
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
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
  );
}

interface PromocodeFormProps {
  promocode: Promocode | null;
  onSave: (data: Partial<Promocode>) => void;
  onCancel: () => void;
}

function PromocodeForm({ promocode, onSave, onCancel }: PromocodeFormProps) {
  const [formData, setFormData] = useState({
    code: promocode?.code || '',
    reward: promocode?.reward || 1,
    usage_limit: promocode?.usage_limit || '',
    is_active: promocode?.is_active ?? true,
    expires_at: promocode?.expires_at || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      usage_limit: formData.usage_limit ? Number(formData.usage_limit) : null,
      expires_at: formData.expires_at || null
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {promocode ? 'Редактировать промокод' : 'Создать промокод'}
        </DialogTitle>
        <DialogDescription>
          Заполните данные промокода
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="code">Код промокода</Label>
          <Input
            id="code"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            placeholder="PROMO2024"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="reward">Награда (звёзды)</Label>
          <Input
            id="reward"
            type="number"
            min="0.01"
            step="0.01"
            value={formData.reward}
            onChange={(e) => setFormData({ ...formData, reward: Number(e.target.value) })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="usage_limit">Лимит использований (необязательно)</Label>
          <Input
            id="usage_limit"
            type="number"
            min="1"
            value={formData.usage_limit}
            onChange={(e) => setFormData({ ...formData, usage_limit: e.target.value })}
            placeholder="Без ограничений"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="expires_at">Дата истечения (необязательно)</Label>
          <Input
            id="expires_at"
            type="datetime-local"
            value={formData.expires_at}
            onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
          />
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="is_active"
            checked={formData.is_active}
            onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
          />
          <Label htmlFor="is_active">Активен</Label>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Отмена
          </Button>
          <Button type="submit">
            {promocode ? 'Сохранить' : 'Создать'}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
