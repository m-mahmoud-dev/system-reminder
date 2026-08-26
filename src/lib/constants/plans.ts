export const PLAN_LIMITS = {
  free: {
    maxEvents: 50,
    maxRemindersPerEvent: 1,
    maxRecurringEvents: 5,
    emailNotifications: false,
    advancedCalendar: false,
    aiScheduling: false,
  },
  pro: {
    maxEvents: -1,
    maxRemindersPerEvent: 10,
    maxRecurringEvents: -1,
    emailNotifications: true,
    advancedCalendar: true,
    aiScheduling: true,
  },
} as const;

export type Plan = keyof typeof PLAN_LIMITS;

export type PlanLimits = {
  maxEvents: number;
  maxRemindersPerEvent: number;
  maxRecurringEvents: number;
  emailNotifications: boolean;
  advancedCalendar: boolean;
  aiScheduling: boolean;
};

export function getPlanLimits(plan: Plan): PlanLimits {
  return PLAN_LIMITS[plan];
}

export function canCreateEvent(plan: Plan, currentEventCount: number): boolean {
  const limit = PLAN_LIMITS[plan].maxEvents;
  return limit < 0 || currentEventCount < limit;
}

export function canCreateReminder(plan: Plan, currentReminderCount: number): boolean {
  const limit = PLAN_LIMITS[plan].maxRemindersPerEvent;
  return limit < 0 || currentReminderCount < limit;
}

export function canCreateRecurringEvent(plan: Plan, currentRecurringCount: number): boolean {
  const limit = PLAN_LIMITS[plan].maxRecurringEvents;
  return limit < 0 || currentRecurringCount < limit;
}

export function hasEmailNotifications(plan: Plan): boolean {
  return PLAN_LIMITS[plan].emailNotifications;
}

export function hasAdvancedCalendar(plan: Plan): boolean {
  return PLAN_LIMITS[plan].advancedCalendar;
}

export function hasAIScheduling(plan: Plan): boolean {
  return PLAN_LIMITS[plan].aiScheduling;
}