import mongoose, { Document, Schema } from 'mongoose';
import connectDB from '../mongoose';

export interface IEvent extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  startAt: Date;
  endAt: Date;
  timezone: string;
  location?: string;
  color: string;
  category: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  recurrenceRule?: string;
  recurrenceExceptions?: Date[];
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    startAt: {
      type: Date,
      required: true,
      index: true,
    },
    endAt: {
      type: Date,
      required: true,
    },
    timezone: {
      type: String,
      required: true,
      default: 'UTC',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    color: {
      type: String,
      default: '#3b82f6',
      match: /^#[0-9A-Fa-f]{6}$/,
    },
    category: {
      type: String,
      default: 'general',
      trim: true,
      maxlength: 50,
    },
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
      index: true,
    },
    recurrenceRule: String,
    recurrenceExceptions: [Date],
  },
  {
    timestamps: true,
  }
);

EventSchema.index({ userId: 1, startAt: 1 });
EventSchema.index({ userId: 1, status: 1 });
EventSchema.index({ userId: 1, category: 1 });

export const Event =
  (mongoose.models.Event as mongoose.Model<IEvent>) || mongoose.model<IEvent>('Event', EventSchema);