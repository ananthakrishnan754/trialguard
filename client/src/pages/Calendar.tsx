import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  AlertTriangle,
  DollarSign,
  Check,
} from 'lucide-react';
import { api } from '../lib/api';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  format,
} from 'date-fns';

interface Subscription {
  _id: string;
  name: string;
  amount: number;
  currency: string;
  nextChargeDate: string;
  trialEndDate?: string;
  status: string;
}

export function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: async () => {
      const { data } = await api.get('/api/subscriptions');
      return data.subscriptions as Subscription[];
    },
  });

  const subscriptions = data || [];

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart);
    const calEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const dayEvents = useMemo(() => {
    const events: Record<string, Subscription[]> = {};

    subscriptions.forEach((sub) => {
      const addDate = (dateStr: string) => {
        const d = format(new Date(dateStr), 'yyyy-MM-dd');
        if (!events[d]) events[d] = [];
        events[d].push(sub);
      };

      if (sub.nextChargeDate) addDate(sub.nextChargeDate);
      if (sub.trialEndDate) addDate(sub.trialEndDate);
    });

    return events;
  }, [subscriptions]);

  const selectedEvents = selectedDay
    ? dayEvents[format(selectedDay, 'yyyy-MM-dd')] || []
    : [];

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-text-primary">Calendar</h1>
        <p className="text-sm text-text-secondary mt-0.5">Upcoming charges and trial end dates</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-bg-surface border border-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-bg-secondary transition-colors">
              <ChevronLeft className="w-4 h-4 text-text-primary" />
            </button>
            <h2 className="text-sm font-semibold text-text-primary">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-bg-secondary transition-colors">
              <ChevronRight className="w-4 h-4 text-text-primary" />
            </button>
          </div>

          <div className="grid grid-cols-7 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-xs text-text-secondary py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {days.map((day) => {
              const dateKey = format(day, 'yyyy-MM-dd');
              const daySubs = dayEvents[dateKey] || [];
              const isSelected = selectedDay && isSameDay(day, selectedDay);

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    'h-20 p-1.5 border border-border/50 text-left hover:bg-bg-secondary transition-colors relative',
                    !isSameMonth(day, currentMonth) && 'opacity-40',
                    isSelected && 'bg-accent/5 border-accent/30',
                    isToday(day) && 'ring-1 ring-accent ring-inset'
                  )}
                >
                  <span className={cn(
                    'text-xs font-medium',
                    isToday(day) ? 'text-accent' : 'text-text-primary'
                  )}>
                    {format(day, 'd')}
                  </span>
                  <div className="mt-1 space-y-0.5">
                    {daySubs.slice(0, 3).map((sub) => (
                      <div
                        key={sub._id}
                        className={cn(
                          'w-1.5 h-1.5 rounded-full',
                          sub.status === 'trial' && sub.trialEndDate && isSameDay(day, new Date(sub.trialEndDate))
                            ? 'bg-amber'
                            : sub.status === 'cancelled'
                            ? 'bg-text-secondary'
                            : 'bg-accent'
                        )}
                      />
                    ))}
                    {daySubs.length > 3 && (
                      <span className="text-[9px] text-text-secondary">+{daySubs.length - 3}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-bg-surface border border-border rounded-lg p-5">
          <h2 className="text-sm font-semibold text-text-primary mb-4">
            {selectedDay
              ? format(selectedDay, 'EEEE, MMMM d')
              : 'Select a day'}
          </h2>

          {!selectedDay && (
            <div className="text-center py-12">
              <CalendarIcon className="w-8 h-8 text-border mx-auto mb-2" />
              <p className="text-xs text-text-secondary">Click a day to see events</p>
            </div>
          )}

          {selectedDay && selectedEvents.length === 0 && (
            <div className="text-center py-12">
              <Check className="w-8 h-8 text-sage/50 mx-auto mb-2" />
              <p className="text-xs text-text-secondary">No charges or trials on this day</p>
            </div>
          )}

          {selectedDay && selectedEvents.length > 0 && (
            <div className="space-y-2">
              {selectedEvents.map((sub) => {
                const isTrialEnd = sub.trialEndDate && isSameDay(selectedDay!, new Date(sub.trialEndDate));
                return (
                  <button
                    key={sub._id}
                    onClick={() => navigate(`/subscriptions/${sub._id}`)}
                    className="w-full text-left p-3 rounded-lg hover:bg-bg-secondary transition-colors border border-border/50"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        isTrialEnd ? 'bg-amber' : 'bg-accent'
                      )} />
                      <span className="text-sm font-medium text-text-primary">{sub.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-text-secondary ml-4">
                      {isTrialEnd ? (
                        <>
                          <AlertTriangle className="w-3 h-3 text-amber" />
                          <span className="text-amber">Trial ends</span>
                        </>
                      ) : (
                        <>
                          <DollarSign className="w-3 h-3" />
                          <span>Renewal — {formatCurrency(sub.amount, sub.currency)}</span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
