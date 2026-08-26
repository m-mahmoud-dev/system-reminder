'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { cn } from '@/lib/utils/cn';

interface QuickCreateProps {
  onCreate: (data: { title: string; date: Date }) => void;
}

export function QuickCreate({ onCreate }: QuickCreateProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({ title: title.trim(), date });
    setTitle('');
    setIsOpen(false);
  };

  return (
    <div className="space-y-2">
      {!isOpen ? (
        <Button
          className="w-full justify-start gap-2"
          variant="outline"
          onClick={() => setIsOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Quick add event
        </Button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 p-4 border rounded-lg bg-card">
          <div className="flex items-center gap-2">
            <Label htmlFor="quick-title" className="sr-only">
              Title
            </Label>
            <Input
              id="quick-title"
              placeholder="Event title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              className="flex-1"
            />
            <Button type="submit" size="sm">
              Add
            </Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Label htmlFor="quick-date" className="font-medium">
              Date:
            </Label>
            <Input
              id="quick-date"
              type="date"
              value={format(date, 'yyyy-MM-dd')}
              onChange={(e) => setDate(new Date(e.target.value))}
              className="w-auto"
            />
          </div>
        </form>
      )}
    </div>
  );
}