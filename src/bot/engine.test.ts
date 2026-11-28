import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generatePersonalCode,
  parseStartPayload,
  RateLimiter,
  MultiAdminCoordinator,
  formatStudentReceivedReply,
  DEFAULT_CONFIG,
  AnonMessage,
  AdminUser,
} from './engine.ts';

test('generatePersonalCode generates consistent code format', () => {
  const code1 = generatePersonalCode(123456);
  const code2 = generatePersonalCode(123456);
  assert.equal(code1, code2);
  assert.match(code1, /^VN-\d{5}$/);
});

test('parseStartPayload parses deep links correctly', () => {
  assert.deepEqual(parseStartPayload('target_98765'), {
    action: 'target',
    targetId: 98765,
  });

  assert.deepEqual(parseStartPayload(''), { action: 'normal' });
  assert.deepEqual(parseStartPayload(undefined), { action: 'normal' });
  assert.deepEqual(parseStartPayload('invalid_text'), { action: 'normal' });
});

test('RateLimiter enforces messages per minute window', () => {
  const limiter = new RateLimiter();
  const userId = 1001;
  const now = 1000000;

  // Limit = 2
  assert.equal(limiter.isAllowed(userId, 2, now), true);
  assert.equal(limiter.isAllowed(userId, 2, now + 1000), true);
  // 3rd within the same minute should be rejected
  assert.equal(limiter.isAllowed(userId, 2, now + 2000), false);

  // After 61 seconds, should be allowed again
  assert.equal(limiter.isAllowed(userId, 2, now + 61000), true);
});

test('MultiAdminCoordinator prevents duplicate responses via claim locks', () => {
  const message: AnonMessage = {
    id: 'msg_1',
    senderId: 555,
    senderPersonalCode: 'VN-55555',
    content: 'سلام جزوه درس دوم کجاست؟',
    type: 'text',
    timestamp: 10000,
    status: 'pending',
    replies: [],
  };

  const admin1: AdminUser = {
    id: 1,
    name: 'استاد شفیعی',
    username: 'shafiee',
    role: 'superadmin',
    avatarColor: '#3b82f6',
    messagesAnswered: 0,
  };

  const admin2: AdminUser = {
    id: 2,
    name: 'پشتیبان رضایی',
    username: 'rezaei',
    role: 'support',
    avatarColor: '#10b981',
    messagesAnswered: 0,
  };

  // Admin 1 claims message
  const claim1 = MultiAdminCoordinator.tryClaim(message, admin1, 20000);
  assert.equal(claim1.success, true);
  assert.equal(message.status, 'in_progress');
  assert.equal(message.claimedByAdminId, 1);

  // Admin 2 tries to claim while locked by Admin 1
  const claim2 = MultiAdminCoordinator.tryClaim(message, admin2, 21000);
  assert.equal(claim2.success, false);
  assert.match(claim2.reason || '', /استاد شفیعی/);

  // Admin 1 completes reply
  const reply = MultiAdminCoordinator.finalizeReply(message, admin1, 'سلام، در کانال قرار گرفت.', 22000);
  assert.equal(message.status, 'answered');
  assert.equal(message.replies.length, 1);
  assert.equal(reply.content, 'سلام، در کانال قرار گرفت.');

  // Now that it's answered, cannot claim again
  const claimAgain = MultiAdminCoordinator.tryClaim(message, admin2, 23000);
  assert.equal(claimAgain.success, false);
});

test('formatStudentReceivedReply formats with branding and channel', () => {
  const formatted = formatStudentReceivedReply(DEFAULT_CONFIG, 'تست پاسخ نورست');
  assert.ok(formatted.includes('نورست | NEVEREST'));
  assert.ok(formatted.includes('@vanetedu'));
  assert.ok(formatted.includes('تست پاسخ نورست'));
});
