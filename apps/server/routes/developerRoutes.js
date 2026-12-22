// Mục Nhà phát triển của thành viên: ứng dụng "Đăng nhập bằng Hugo Studio" tự tạo,
// và danh sách ứng dụng đang được phép dùng tài khoản của mình.
// Nhận phiên đăng nhập, hoặc token OAuth quyền `developer` (Kairo).
import express from 'express';
import OAuthClient from '../models/OAuthClient.js';
import OAuthToken from '../models/OAuthToken.js';
import OAuthAuthorizationCode from '../models/OAuthAuthorizationCode.js';
import { requireMember } from '../middleware/authMiddleware.js';
import { acceptDeveloperToken } from '../middleware/developerAuth.js';
import { hash, normalizeRedirectUris, optionalWebUrl, originsFromRedirectUris, randomToken } from './oauthRoutes.js';

const router = express.Router();
router.use(acceptDeveloperToken);
router.use(requireMember, (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  // requireMember cho admin thao tác thay bằng email trong body; ở đây không cần.
  if (req.isAdminActor || !req.memberEmail) return res.status(403).json({ error: 'Chỉ dành cho tài khoản thành viên.' });
  return next();
});

export const MAX_APPS = 5;
// Tên dễ bị nhầm với ứng dụng của Hugo Studio. So sau khi bỏ dấu, khoảng trắng, ký tự lạ.
const RESERVED = /hugo|kairo|wishpax/;
const plain = (value) => String(value).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');

const view = (client) => ({
  id: String(client._id),
  name: client.name,
  description: client.description,
  clientId: client.clientId,
  clientType: client.clientType,
  redirectUris: client.redirectUris,
  homepageUrl: client.homepageUrl,
  privacyUrl: client.privacyUrl,
  status: client.status,
  createdAt: client.createdAt,
  lastUsedAt: client.lastUsedAt,
});

/** Đọc các mục người dùng gửi. Trả { error } hoặc { set }. Chỉ đụng mục có mặt trong body. */
export function readAppInput(body = {}, { creating = false } = {}) {
  const set = {};
  if (creating || body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.replace(/\s+/g, ' ').trim() : '';
    if (name.length < 2 || name.length > 60) return { error: 'Tên ứng dụng cần từ 2 đến 60 ký tự.' };
    if (RESERVED.test(plain(name))) return { error: 'Tên này dễ nhầm với ứng dụng của Hugo Studio. Vui lòng chọn tên khác.' };
    set.name = name;
  }
  if (body.description !== undefined) set.description = String(body.description).trim().slice(0, 300);
  if (creating || body.redirectUris !== undefined) {
    const uris = normalizeRedirectUris(body.redirectUris);
    // Thành viên chỉ dùng https (hoặc http trên máy mình): scheme tự đặt có thể bị app khác chiếm.
    if (!uris || uris.some((uri) => !/^https?:/.test(uri))) return { error: 'Địa chỉ nhận kết quả phải là https://… hoặc http://localhost…' };
    set.redirectUris = uris;
    set.allowedOrigins = originsFromRedirectUris(uris);
  }
  for (const field of ['homepageUrl', 'privacyUrl']) {
    if (body[field] === undefined) continue;
    const url = optionalWebUrl(body[field]);
    if (url === null) return { error: 'Liên kết trang chủ hoặc trang quyền riêng tư chưa đúng.' };
    set[field] = url;
  }
  return { set };
}

const fail = (res, error, what) => {
  console.error(`[developer ${what}]`, error.message);
  return res.status(500).json({ error: 'Máy chủ chưa làm được việc này. Vui lòng thử lại.' });
};
const own = (req) => (/^[a-f0-9]{24}$/.test(req.params.id) ? { _id: req.params.id, ownerEmail: req.memberEmail } : null);
const revokeAll = (clientId) => Promise.all([
  OAuthToken.updateMany({ clientId, revokedAt: null }, { $set: { revokedAt: new Date() } }),
  OAuthAuthorizationCode.deleteMany({ clientId }),
]);

router.get('/apps', async (req, res) => {
  try {
    const apps = await OAuthClient.find({ ownerEmail: req.memberEmail }).sort({ createdAt: -1 }).lean();
    return res.json({ apps: apps.map(view), max: MAX_APPS });
  } catch (error) { return fail(res, error, 'apps'); }
});

router.post('/apps', async (req, res) => {
  try {
    const { error, set } = readAppInput(req.body, { creating: true });
    if (error) return res.status(400).json({ error });
    // ponytail: đếm rồi tạo, hai request cùng lúc có thể dư một ứng dụng; vô hại.
    if (await OAuthClient.countDocuments({ ownerEmail: req.memberEmail }) >= MAX_APPS) {
      return res.status(409).json({ error: `Mỗi tài khoản tạo tối đa ${MAX_APPS} ứng dụng.` });
    }
    const clientType = req.body.clientType === 'public' ? 'public' : 'confidential';
    const clientSecret = clientType === 'confidential' ? randomToken('hugs') : '';
    const app = await OAuthClient.create({
      ...set,
      clientType,
      clientId: randomToken('hugo'),
      clientSecretHash: clientSecret ? hash(clientSecret) : '',
      secretRotatedAt: clientSecret ? new Date() : null,
      allowedScopes: ['profile', 'email'],
      ownerEmail: req.memberEmail,
      createdBy: 'member',
    });
    return res.status(201).json({ app: view(app), clientSecret: clientSecret || undefined });
  } catch (error) { return fail(res, error, 'create'); }
});

router.patch('/apps/:id', async (req, res) => {
  try {
    const { error, set } = readAppInput(req.body);
    if (error) return res.status(400).json({ error });
    const app = own(req) && await OAuthClient.findOneAndUpdate(own(req), { $set: set }, { new: true, lean: true });
    return app ? res.json({ app: view(app) }) : res.status(404).json({ error: 'Không tìm thấy ứng dụng.' });
  } catch (error) { return fail(res, error, 'update'); }
});

router.post('/apps/:id/secret', async (req, res) => {
  try {
    const clientSecret = randomToken('hugs');
    const app = own(req) && await OAuthClient.findOneAndUpdate(
      { ...own(req), clientType: 'confidential' },
      { $set: { clientSecretHash: hash(clientSecret), secretRotatedAt: new Date() } },
      { new: true, lean: true },
    );
    if (!app) return res.status(404).json({ error: 'Không tìm thấy ứng dụng.' });
    await revokeAll(app.clientId);
    return res.json({ clientSecret });
  } catch (error) { return fail(res, error, 'secret'); }
});

router.delete('/apps/:id', async (req, res) => {
  try {
    // Ứng dụng bị quản trị viên thu hồi thì giữ lại, để không xoá rồi tạo lại cho sạch dấu.
    const app = own(req) && await OAuthClient.findOneAndDelete({ ...own(req), status: 'active' }).lean();
    if (!app) return res.status(404).json({ error: 'Không tìm thấy ứng dụng.' });
    await revokeAll(app.clientId);
    return res.json({ ok: true });
  } catch (error) { return fail(res, error, 'delete'); }
});

router.get('/connections', async (req, res) => {
  try {
    const rows = await OAuthToken.aggregate([
      { $match: { memberEmail: req.memberEmail, revokedAt: null, refreshExpiresAt: { $gt: new Date() } } },
      { $sort: { createdAt: 1 } },
      { $group: { _id: '$clientId', since: { $first: '$createdAt' }, lastUsedAt: { $max: '$updatedAt' }, scopes: { $last: '$scopes' } } },
    ]);
    const clients = await OAuthClient.find({ clientId: { $in: rows.map((row) => row._id) } }).lean();
    const byId = new Map(clients.map((client) => [client.clientId, client]));
    return res.json({
      connections: rows.filter((row) => byId.has(row._id)).map((row) => {
        const client = byId.get(row._id);
        return {
          clientId: row._id, name: client.name, homepageUrl: client.homepageUrl, verified: !client.ownerEmail,
          scopes: row.scopes, since: row.since, lastUsedAt: row.lastUsedAt,
        };
      }),
    });
  } catch (error) { return fail(res, error, 'connections'); }
});

router.delete('/connections/:clientId', async (req, res) => {
  try {
    const filter = { clientId: String(req.params.clientId), memberEmail: req.memberEmail };
    await Promise.all([
      OAuthToken.updateMany({ ...filter, revokedAt: null }, { $set: { revokedAt: new Date() } }),
      OAuthAuthorizationCode.deleteMany(filter),
    ]);
    return res.json({ ok: true });
  } catch (error) { return fail(res, error, 'disconnect'); }
});

export default router;
