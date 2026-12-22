import mongoose, { Document, Schema } from 'mongoose';

export interface IReminder extends Document {
  eventId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  offsetMinutes: number;
  type: 'in_app' | 'email' | 'push';
  triggerAt: Date;
  sent: boolean;
  sentAt?: Date;
  createdAt: Date;
}

const ReminderSchema = new Schema<IReminder>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    offsetMinutes: {
      type: Number,
      required: true,
      min: 1,
    },
    type: {
      type: String,
      enum: ['in_app', 'email', 'push'],
      default: 'in_app',
    },
    triggerAt: {
      type: Date,
      required: true,
      index: true,
    },
    sent: {
      type: Boolean,
      default: false,
      index: true,
    },
    sentAt: Date,
  },
  {
    timestamps: true,
  }
);

ReminderSchema.index({ userId: 1, sent: 1, triggerAt: 1 });
ReminderSchema.index({ eventId: 1 });

export const Reminder =
  (mongoose.models.Reminder as mongoose.Model<IReminder>) || mongoose.model<IReminder>('Reminder', ReminderSchema);