import crypto from 'node:crypto';
import OAuthClient from '../models/OAuthClient.js';
import OAuthToken from '../models/OAuthToken.js';

/**
 * Đặt TRƯỚC requireMember ở các route nhà phát triển: nhận thêm token OAuth có
 * quyền `developer` (Kairo). requireMember vẫn chạy đủ mọi cổng tài khoản phía
 * sau (khoá an ninh, hết hạn, hồ sơ thiếu) trên email của token.
 */
export const acceptDeveloperToken = async (req, res, next) => {
  const raw = String(req.headers.authorization || '').match(/^Bearer\s+(hsa_[\w-]+)$/i)?.[1];
  if (!raw) return next();
  try {
    const token = await OAuthToken.findOne({
      accessTokenHash: crypto.createHash('sha256').update(raw).digest('hex'),
      revokedAt: null,
      accessExpiresAt: { $gt: new Date() },
      scopes: 'developer',
    }).lean();
    // Quyền đọc lại từ client: gỡ `developer` khỏi client là token cũ mất quyền ngay.
    const client = token && await OAuthClient.exists({ clientId: token.clientId, status: 'active', allowedScopes: 'developer' });
    if (!client) return res.status(401).json({ error: 'invalid_token', message: 'Token không hợp lệ hoặc không có quyền nhà phát triển.' });
    req.oauthMemberEmail = token.memberEmail;
    return next();
  } catch (error) {
    console.error('[developer token]', error.message);
    return res.status(503).json({ code: 'AUTH_UNAVAILABLE', error: 'Máy chủ tạm thời không thể xác thực. Vui lòng thử lại.' });
  }
};
