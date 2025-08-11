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
import { Plus, Hash, Trash2 } from 'lucide-react';
import type { RequiredChannel } from '@shared/types';

interface RequiredChannelsManagementProps {
  adminKey: string;
}

export function RequiredChannelsManagement({ adminKey }: RequiredChannelsManagementProps) {
  const [channels, setChannels] = useState<RequiredChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = async () => {
    try {
      const response = await fetch('/api/admin/required-channels', {
        headers: { 'X-Admin-Key': adminKey }
      });
      const data = await response.json();
      
      if (data.success) {
        setChannels(data.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const addChannel = async (channelData: any) => {
    try {
      const response = await fetch('/api/admin/required-channels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': adminKey
        },
        body: JSON.stringify(channelData)
      });

      if (response.ok) {
        fetchChannels();
        setDialogOpen(false);
      }
    } catch (error) {
      console.error('Error adding channel:', error);
    }
  };

  const deleteChannel = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/required-channels/${id}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Key': adminKey }
      });

      if (response.ok) {
        fetchChannels();
      }
    } catch (error) {
      console.error('Error deleting channel:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Hash className="h-5 w-5" />
              Обязательные каналы
            </CardTitle>
            <CardDescription>
              Каналы на которые должны быть подписаны пользователи
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Добавить канал
              </Button>
            </DialogTrigger>
            <DialogContent>
              <ChannelForm onSave={addChannel} onCancel={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Канал</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Тип</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Загрузка...</TableCell>
                </TableRow>
              ) : channels.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    Обязательные каналы не настроены
                  </TableCell>
                </TableRow>
              ) : (
                channels.map((channel) => (
                  <TableRow key={channel.id}>
                    <TableCell>
                      <div className="font-medium">
                        {channel.channel_name || channel.channel_username}
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="bg-muted px-2 py-1 rounded text-sm">
                        {channel.channel_username}
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge variant={channel.is_private ? 'secondary' : 'outline'}>
                        {channel.is_private ? 'Закрытый' : 'Открытый'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={channel.is_active ? 'default' : 'secondary'}>
                        {channel.is_active ? 'Активен' : 'Неактивен'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="text-red-600">
                            <Trash2 className="h-4 w-4" />
                            Удалить
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Удалить канал?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Пользователи больше не будут обязаны подписываться на этот канал.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Отмена</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteChannel(channel.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Удалить
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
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

interface ChannelFormProps {
  onSave: (data: any) => void;
  onCancel: () => void;
}

function ChannelForm({ onSave, onCancel }: ChannelFormProps) {
  const [formData, setFormData] = useState({
    channel_username: '',
    channel_name: '',
    is_private: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Добавить обязательный канал</DialogTitle>
        <DialogDescription>
          Пользователи должны будут подписаться на этот канал
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="channel_username">Username канала</Label>
          <Input
            id="channel_username"
            value={formData.channel_username}
            onChange={(e) => setFormData({ ...formData, channel_username: e.target.value })}
            placeholder="@channel_name или https://t.me/channel_name"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="channel_name">Название канала (необязательно)</Label>
          <Input
            id="channel_name"
            value={formData.channel_name}
            onChange={(e) => setFormData({ ...formData, channel_name: e.target.value })}
            placeholder="Красивое название для отображения"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="is_private"
            checked={formData.is_private}
            onCheckedChange={(checked) => setFormData({ ...formData, is_private: checked })}
          />
          <Label htmlFor="is_private">Закрытый канал</Label>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            Отмена
          </Button>
          <Button type="submit">Добавить</Button>
        </DialogFooter>
      </form>
    </>
  );
}
