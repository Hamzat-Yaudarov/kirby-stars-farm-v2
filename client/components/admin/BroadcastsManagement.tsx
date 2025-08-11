import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Send, MessageSquare, Users, CheckCircle, XCircle } from 'lucide-react';
import type { BroadcastMessage } from '@shared/types';

interface BroadcastsManagementProps {
  adminKey: string;
}

export function BroadcastsManagement({ adminKey }: BroadcastsManagementProps) {
  const [messages, setMessages] = useState<BroadcastMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sending, setSending] = useState<number | null>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await fetch('/api/admin/broadcasts', {
        headers: { 'X-Admin-Key': adminKey }
      });
      const data = await response.json();
      
      if (data.success) {
        setMessages(data.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const createMessage = async (messageData: any) => {
    try {
      const response = await fetch('/api/admin/broadcasts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': adminKey
        },
        body: JSON.stringify(messageData)
      });

      if (response.ok) {
        fetchMessages();
        setDialogOpen(false);
      }
    } catch (error) {
      console.error('Error creating message:', error);
    }
  };

  const sendMessage = async (id: number) => {
    try {
      setSending(id);
      const response = await fetch(`/api/admin/broadcasts/${id}/send`, {
        method: 'POST',
        headers: { 'X-Admin-Key': adminKey }
      });

      const data = await response.json();
      
      if (data.success) {
        alert(`Рассылка завершена! Отправлено: ${data.data.sent}, Ошибок: ${data.data.failed}`);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Ошибка при отправке рассылки');
    } finally {
      setSending(null);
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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Управление рассылками
            </CardTitle>
            <CardDescription>
              Создавайте и отправл��йте сообщения всем пользователям
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Создать сообщение
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <MessageForm onSave={createMessage} onCancel={() => setDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Сообщение</TableHead>
                <TableHead>Создано</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">Загрузка...</TableCell>
                </TableRow>
              ) : messages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    Сообщения не найдены
                  </TableCell>
                </TableRow>
              ) : (
                messages.map((message) => (
                  <TableRow key={message.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{message.title}</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {message.content.slice(0, 100)}...
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(message.created_at)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={message.is_active ? 'default' : 'secondary'}>
                        {message.is_active ? 'Активно' : 'Неактивно'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={sending === message.id}
                          >
                            {sending === message.id ? (
                              <>Отправляется...</>
                            ) : (
                              <>
                                <Send className="h-4 w-4 mr-1" />
                                Отправить
                              </>
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Отправить рассылку?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Сообщение будет отправлено всем активным пользователям бота. 
                              Это действие нельзя отменить.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Отмена</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => sendMessage(message.id)}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              Отправить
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

interface MessageFormProps {
  onSave: (data: any) => void;
  onCancel: () => void;
}

function MessageForm({ onSave, onCancel }: MessageFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    buttons: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let buttons = [];
    if (formData.buttons.trim()) {
      try {
        buttons = JSON.parse(formData.buttons);
      } catch (error) {
        alert('Ошибка в формате JSON кнопок');
        return;
      }
    }

    onSave({
      title: formData.title,
      content: formData.content,
      buttons
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Создать сообщение для рассылки</DialogTitle>
        <DialogDescription>
          Заполните содержимое сообщения
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">Заголовок</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Краткое описание рассылки"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="content">Текст сообщения</Label>
          <Textarea
            id="content"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="Текст который увидят пользователи..."
            rows={6}
            required
          />
          <div className="text-xs text-muted-foreground">
            Поддерживается Markdown форматирование
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="buttons">Кнопки (JSON, необязательно)</Label>
          <Textarea
            id="buttons"
            value={formData.buttons}
            onChange={(e) => setFormData({ ...formData, buttons: e.target.value })}
            placeholder='[["text": "Кнопка 1", "callback_data": "action1"]]'
            rows={3}
          />
          <div className="text-xs text-muted-foreground">
            Формат: массив массивов объектов с полями text и callback_data/url
          </div>
        </div>

        <div className="border rounded p-4 bg-muted/50">
          <h4 className="font-medium mb-2">Предварительный просмотр:</h4>
          <div className="text-sm">
            <div className="font-medium">{formData.title || 'Заголовок'}</div>
            <div className="mt-1 whitespace-pre-wrap">
              {formData.content || 'Текст сообщения...'}
            </div>
          </div>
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
