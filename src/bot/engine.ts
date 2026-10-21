/**
 * Vanet Educational Group - Anonymous Telegram Bot Core Engine
 * Logic for routing, anti-spam, multi-admin assignment, and state management.
 */

export interface TelegramUser {
  id: number;
  username?: string;
  firstName: string;
  lastName?: string;
  isBanned?: boolean;
  joinedChannel?: boolean;
  personalCode: string;
  createdAt: number;
}

export interface AdminUser {
  id: number;
  name: string;
  username: string;
  role: 'superadmin' | 'support';
  avatarColor: string;
  messagesAnswered: number;
}

export type MessageType = 'text' | 'voice' | 'photo' | 'document' | 'sticker';

export interface AnonMessage {
  id: string;
  senderId: number;
  senderPersonalCode: string;
  category?: 'academic' | 'consulting' | 'feedback' | 'general';
  content: string;
  type: MessageType;
  mediaUrl?: string;
  timestamp: number;
  status: 'pending' | 'in_progress' | 'answered' | 'rejected';
  claimedByAdminId?: number;
  claimedByAdminName?: string;
  claimedAt?: number;
  replies: AnonReply[];
}

export interface AnonReply {
  id: string;
  adminId: number;
  adminName: string;
  content: string;
  timestamp: number;
}

export interface BotConfig {
  botName: string;
  botUsername: string;
  channelUsername: string; // e.g. "vanetedu"
  channelUrl: string; // e.g. "https://t.me/vanetedu"
  requireChannelJoin: boolean;
  rateLimitMessagesPerMinute: number;
  replyPrefix: string;
  welcomeMessage: string;
  allowMedia: boolean;
}

export const DEFAULT_CONFIG: BotConfig = {
  botName: 'ربات ناشناس گروه آموزشی وانت',
  botUsername: 'vanet_anon_bot',
  channelUsername: 'vanetedu',
  channelUrl: 'https://t.me/vanetedu',
  requireChannelJoin: true,
  rateLimitMessagesPerMinute: 4,
  replyPrefix: '📩 پاسخ از طرف تیم پشتیبانی گروه آموزشی وانت:',
  welcomeMessage: `سلام به ربات پیام ناشناس رسمی گروه آموزشی وانت خوش آمدید! 🚗✨

اینجا می‌تونید کاملاً ناشناس سوالات درسی، انتقادات، پیشنهادات یا مشکلات خود را برای تیم اساتید و پشتیبانی وانت بفرستید.

همچنین می‌توانید لینک اختصاصی ناشناس خود را بسازید و با دوستانتان به اشتراک بگذارید!`,
  allowMedia: true,
};

// Generates a short unique anonymized code like VN-8492
export function generatePersonalCode(userId: number): string {
  const hash = Math.abs((userId * 2654435761) % 90000) + 10000;
  return `VN-${hash}`;
}

// Parses start parameter e.g. "target_123" or "anon"
export function parseStartPayload(payload?: string): { action: 'target' | 'normal'; targetId?: number } {
  if (!payload || !payload.trim()) {
    return { action: 'normal' };
  }
  const clean = payload.trim();
  if (clean.startsWith('target_')) {
    const id = parseInt(clean.replace('target_', ''), 10);
    if (!isNaN(id)) {
      return { action: 'target', targetId: id };
    }
  }
  return { action: 'normal' };
}

// Sliding window anti-spam rate limiter
export class RateLimiter {
  private timestamps: Map<number, number[]> = new Map();

  isAllowed(userId: number, limitPerMinute: number, now = Date.now()): boolean {
    const windowMs = 60 * 1000;
    const userTimes = this.timestamps.get(userId) || [];
    const validTimes = userTimes.filter((t) => now - t < windowMs);

    if (validTimes.length >= limitPerMinute) {
      this.timestamps.set(userId, validTimes);
      return false;
    }

    validTimes.push(now);
    this.timestamps.set(userId, validTimes);
    return true;
  }

  reset(userId?: number) {
    if (userId) {
      this.timestamps.delete(userId);
    } else {
      this.timestamps.clear();
    }
  }
}

// Multi-admin claim manager to avoid duplicate responses
export class MultiAdminCoordinator {
  // Claim lock duration (5 minutes)
  static CLAIM_TIMEOUT_MS = 5 * 60 * 1000;

  static tryClaim(
    message: AnonMessage,
    admin: AdminUser,
    now = Date.now()
  ): { success: boolean; reason?: string } {
    if (message.status === 'answered') {
      return { success: false, reason: 'این پیام قبلاً پاسخ داده شده است.' };
    }

    // Check if claimed by someone else and lock is still fresh
    if (
      message.claimedByAdminId &&
      message.claimedByAdminId !== admin.id &&
      message.claimedAt &&
      now - message.claimedAt < MultiAdminCoordinator.CLAIM_TIMEOUT_MS
    ) {
      return {
        success: false,
        reason: `این پیام در حال حاضر توسط "${message.claimedByAdminName}" در حال پاسخگویی است.`,
      };
    }

    message.claimedByAdminId = admin.id;
    message.claimedByAdminName = admin.name;
    message.claimedAt = now;
    message.status = 'in_progress';

    return { success: true };
  }

  static releaseClaim(message: AnonMessage, adminId: number): boolean {
    if (message.claimedByAdminId === adminId && message.status === 'in_progress') {
      message.claimedByAdminId = undefined;
      message.claimedByAdminName = undefined;
      message.claimedAt = undefined;
      message.status = 'pending';
      return true;
    }
    return false;
  }

  static finalizeReply(
    message: AnonMessage,
    admin: AdminUser,
    replyContent: string,
    now = Date.now()
  ): AnonReply {
    const reply: AnonReply = {
      id: `rep_${now}_${Math.random().toString(36).substring(2, 6)}`,
      adminId: admin.id,
      adminName: admin.name,
      content: replyContent.trim(),
      timestamp: now,
    };

    message.replies.push(reply);
    message.status = 'answered';
    message.claimedByAdminId = undefined;
    message.claimedByAdminName = undefined;
    message.claimedAt = undefined;

    return reply;
  }
}

// Format message for student recipient
export function formatStudentReceivedReply(config: BotConfig, replyContent: string): string {
  return `${config.replyPrefix}\n\n${replyContent}\n\n━━━━━━━━━━━━━━━\nکانال آموزشی وانت: @${config.channelUsername}`;
}
