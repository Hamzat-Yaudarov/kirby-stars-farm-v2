import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Heart, Edit, Trash2 } from 'lucide-react';
import type { Pet } from '@shared/types';

interface PetsManagementProps {
  adminKey: string;
}

export function PetsManagement({ adminKey }: PetsManagementProps) {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const response = await fetch('/api/admin/pets', {
        headers: { 'X-Admin-Key': adminKey }
      });
      const data = await response.json();
      
      if (data.success) {
        setPets(data.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const savePet = async (petData: Partial<Pet>) => {
    try {
      const url = editingPet 
        ? `/api/admin/pets/${editingPet.id}`
        : '/api/admin/pets';
      
      const response = await fetch(url, {
        method: editingPet ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Key': adminKey
        },
        body: JSON.stringify(petData)
      });

      if (response.ok) {
        fetchPets();
        setDialogOpen(false);
        setEditingPet(null);
      }
    } catch (error) {
      console.error('Error saving pet:', error);
    }
  };

  const deletePet = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/pets/${id}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Key': adminKey }
      });

      if (response.ok) {
        fetchPets();
      }
    } catch (error) {
      console.error('Error deleting pet:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Управление питомцами
            </CardTitle>
            <CardDescription>
              Создавайте и настраивайте питомцев с бустами
            </CardDescription>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingPet(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Создать питомца
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <PetForm
                pet={editingPet}
                onSave={savePet}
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
                <TableHead>Питомец</TableHead>
                <TableHead>Цена</TableHead>
                <TableHead>Бусты</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Загрузка...</TableCell>
                </TableRow>
              ) : pets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Питомцы не найдены</TableCell>
                </TableRow>
              ) : (
                pets.map((pet) => (
                  <TableRow key={pet.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{pet.name}</div>
                        {pet.description && (
                          <div className="text-sm text-muted-foreground">
                            {pet.description.slice(0, 50)}...
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {pet.base_price} ⭐
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs space-y-1">
                        {pet.click_boost > 0 && (
                          <div>Клики: +{(pet.click_boost * 100).toFixed(1)}%</div>
                        )}
                        {pet.referral_level1_boost > 0 && (
                          <div>Реф.1: +{pet.referral_level1_boost} ⭐</div>
                        )}
                        {pet.referral_level2_boost > 0 && (
                          <div>Реф.2: +{pet.referral_level2_boost} ⭐</div>
                        )}
                        {pet.task_boost > 0 && (
                          <div>Задания: +{(pet.task_boost * 100).toFixed(1)}%</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={pet.is_active ? 'default' : 'secondary'}>
                        {pet.is_active ? 'Активен' : 'Неактивен'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingPet(pet)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <PetForm
                              pet={pet}
                              onSave={savePet}
                              onCancel={() => setEditingPet(null)}
                            />
                          </DialogContent>
                        </Dialog>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" className="text-red-600">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Удалить питомца?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Это действие нельзя отменить.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Отмена</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deletePet(pet.id)}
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

interface PetFormProps {
  pet: Pet | null;
  onSave: (data: Partial<Pet>) => void;
  onCancel: () => void;
}

function PetForm({ pet, onSave, onCancel }: PetFormProps) {
  const [formData, setFormData] = useState({
    name: pet?.name || '',
    description: pet?.description || '',
    base_price: pet?.base_price || 10,
    click_boost: pet?.click_boost || 0,
    referral_level1_boost: pet?.referral_level1_boost || 0,
    referral_level2_boost: pet?.referral_level2_boost || 0,
    task_boost: pet?.task_boost || 0,
    image_url: pet?.image_url || '',
    is_active: pet?.is_active ?? true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {pet ? 'Редактировать питомца' : 'Создать питомца'}
        </DialogTitle>
        <DialogDescription>
          Настройте параметры питомца и его бусты
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Название</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="base_price">Цена (звёзды)</Label>
            <Input
              id="base_price"
              type="number"
              min="1"
              value={formData.base_price}
              onChange={(e) => setFormData({ ...formData, base_price: Number(e.target.value) })}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Описание</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={2}
          />
        </div>

        <div className="space-y-4">
          <Label className="text-base font-medium">Бусты</Label>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="click_boost">Буст кликов (%)</Label>
              <Input
                id="click_boost"
                type="number"
                min="0"
                step="0.01"
                value={formData.click_boost}
                onChange={(e) => setFormData({ ...formData, click_boost: Number(e.target.value) })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task_boost">Буст заданий (%)</Label>
              <Input
                id="task_boost"
                type="number"
                min="0"
                step="0.01"
                value={formData.task_boost}
                onChange={(e) => setFormData({ ...formData, task_boost: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="referral_level1_boost">Буст рефералов 1 ур. (⭐)</Label>
              <Input
                id="referral_level1_boost"
                type="number"
                min="0"
                step="0.01"
                value={formData.referral_level1_boost}
                onChange={(e) => setFormData({ ...formData, referral_level1_boost: Number(e.target.value) })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="referral_level2_boost">Буст рефералов 2 ур. (⭐)</Label>
              <Input
                id="referral_level2_boost"
                type="number"
                min="0"
                step="0.01"
                value={formData.referral_level2_boost}
                onChange={(e) => setFormData({ ...formData, referral_level2_boost: Number(e.target.value) })}
              />
            </div>
          </div>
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
            {pet ? 'Сохранить' : 'Создать'}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
