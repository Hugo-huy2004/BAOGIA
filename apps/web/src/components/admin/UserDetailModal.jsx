import { useState, useEffect } from 'react';
import AdminUserOverview from './AdminUserOverview';
import adminBrainApi from '../../services/api/modules/adminBrainApi';
import { notify } from '../../lib/notify';
import ProfileExpiryTab from './user/ProfileExpiryTab';

export default function UserDetailModal({ user, onClose, onRefresh }) {
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState(null);
  // "overview" mở mặc định: nó là chỗ DUY NHẤT hiện việc đang chờ admin duyệt
  // (kháng nghị mở khoá). Các tab cũ chỉ đọc 5 nguồn nên
  // những việc đó nằm chờ mà không ai thấy.
  const [activeTab, setActiveTab] = useState('overview'); // overview | profile | tickets | email | security

  // Lưu hồ sơ / gia hạn (form nằm trong ProfileExpiryTab)
  const [savingProfile, setSavingProfile] = useState(false);

  // Direct Email Form State
  const [emailSubject, setEmailSubject] = useState('');
  const [emailInstructions, setEmailInstructions] = useState('');
  const [emailSending, setEmailSending] = useState(false);

  // AI Ticket Reply State
  const [replyingTicketId, setReplyingTicketId] = useState(null);
  const [aiDraftReply, setAiDraftReply] = useState('');
  const [aiDraftLoading, setAiDraftLoading] = useState(false);

  // `silent`: tải lại sau khi lưu/gia hạn mà không thay cả cửa sổ bằng vòng xoay.
  const fetchDetails = async ({ silent = false } = {}) => {
    if (!user?._id) return;
    if (!silent) setLoading(true);
    try {
      const data = await adminBrainApi.getUserDetails(user._id);
      setDetails(data);
    } catch (err) {
      notify.error(err.message || 'Lỗi khi tải chi tiết người dùng');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  // Chạy theo đúng các giá trị liệt kê; thêm hàm (tạo mới mỗi render) vào sẽ gọi lặp vô hạn.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  /** Chỉ nhận những ô đã đổi (ProfileExpiryTab tự so). Trả true khi lưu xong. */
  const handleSaveProfile = async (changes) => {
    setSavingProfile(true);
    try {
      const res = await adminBrainApi.updateUserProfileAndExpiration(user._id, changes);
      notify.success(res.message || 'Đã cập nhật hồ sơ');
      await fetchDetails({ silent: true });
      if (onRefresh) onRefresh();
      return true;
    } catch (err) {
      notify.error(err.message || 'Lỗi cập nhật hồ sơ');
      return false;
    } finally {
      setSavingProfile(false);
    }
  };

  const updateExpiry = async (payload, successText) => {
    setSavingProfile(true);
    try {
      await adminBrainApi.updateUserProfileAndExpiration(user._id, payload);
      notify.success(successText);
      await fetchDetails({ silent: true });
      if (onRefresh) onRefresh();
    } catch (err) {
      notify.error(err.message || 'Lỗi cập nhật thời hạn');
    } finally {
      setSavingProfile(false);
    }
  };
  const handleExtendExpiration = (addDays) => updateExpiry({ addDays }, `Đã gia hạn thêm ${addDays} ngày`);
  const handleSetExpiry = (expiresAt) => updateExpiry({ expiresAt }, `Đã đặt hạn đến ${new Date(expiresAt).toLocaleDateString('vi-VN')}`);

  const handleSendDirectEmail = async (e) => {
    e.preventDefault();
    if (!emailSubject.trim() || !emailInstructions.trim()) {
      return notify.error('Vui lòng điền tiêu đề và nội dung hướng dẫn email');
    }
    setEmailSending(true);
    try {
      const res = await adminBrainApi.sendDirectUserEmail(user._id, {
        subject: emailSubject,
        instructions: emailInstructions
      });
      notify.success(res.message || 'Đã gửi email thành công');
      setEmailSubject('');
      setEmailInstructions('');
    } catch (err) {
      notify.error(err.message || 'Lỗi gửi email');
    } finally {
      setEmailSending(false);
    }
  };

  const handleRevokeSession = async () => {
    const who = details?.bio?.displayName || user?.displayName || details?.bio?.email || user?.email || 'người dùng này';
    if (!window.confirm(`Bạn có chắc chắn muốn thu hồi phiên làm việc của ${who}?`)) return;
    try {
      const res = await adminBrainApi.revokeUserSession(user._id);
      notify.success(res.message || 'Đã đăng xuất cưỡng chế người dùng');
      fetchDetails();
    } catch (err) {
      notify.error(err.message);
    }
  };

  const handleAIDraftReply = async (ticketId) => {
    setReplyingTicketId(ticketId);
    setAiDraftLoading(true);
    try {
      const res = await adminBrainApi.draftTicketReply(ticketId);
      setAiDraftReply(res.reply || '');
    } catch (err) {
      notify.error(err.message || 'Lỗi tạo câu trả lời AI');
    } finally {
      setAiDraftLoading(false);
    }
  };

  if (!user) return null;
  const bio = details?.bio || user;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xl animate-fadeIn select-none">
      <div className="bg-white dark:bg-[#121422] text-slate-900 dark:text-white w-full max-w-5xl max-h-[90vh] rounded-[36px] border border-slate-200/80 dark:border-white/15 shadow-2xl flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-transparent backdrop-blur-3xl">
          <div className="flex items-center gap-4">
            {bio.avatarUrl ? (
              <img src={bio.avatarUrl} alt="" className="w-14 h-14 rounded-2xl object-cover border border-slate-200 dark:border-white/20 shadow-md" />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xl font-black text-white shadow-lg">
                {bio.displayName?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-black tracking-wide text-slate-900 dark:text-white">{bio.displayName}</h3>
                {bio.starVip && (
                  <span className="px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40 text-[10px] font-extrabold flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">star</span> VIP
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                <span className="font-semibold">{bio.email}</span>
                <span>•</span>
                <span className="font-mono text-blue-600 dark:text-blue-400">/bio/{bio.slug}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Modal Segmented Navigation Capsules */}
        <div className="px-6 py-3 border-b border-slate-200/80 dark:border-white/10 flex items-center gap-2 bg-slate-50/80 dark:bg-[#0d0e18] overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'overview' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">radar</span> Toàn cảnh
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'profile' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">person</span> Hồ sơ &amp; HSD
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tickets')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'tickets' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">support_agent</span> Tickets ({(details?.tickets || []).length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('email')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'email' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">mail</span> Gửi Email
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'security' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-base">shield</span> An ninh ({details?.securityCount || 0})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-grow space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-slate-500 gap-3">
              <span className="material-symbols-outlined animate-spin text-2xl">sync</span>
              <span>Đang tải thông tin thành viên...</span>
            </div>
          ) : (
            <>
              {/* TAB 1: PROFILE & EXPIRATION & CONTROLS */}
              {activeTab === 'overview' && (
                <AdminUserOverview userId={user?._id} />
              )}

              {activeTab === 'profile' && (
                <ProfileExpiryTab
                  bio={bio}
                  saving={savingProfile}
                  onSave={handleSaveProfile}
                  onExtend={handleExtendExpiration}
                  onSetExpiry={handleSetExpiry}
                  onRevokeSession={handleRevokeSession}
                />
              )}

              {/* TAB 4: TICKETS & AI DRAFT REPLY */}
              {activeTab === 'tickets' && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-indigo-500 text-lg">support_agent</span> Ticket Yêu cầu Hỗ trợ ({(details?.tickets || []).length})
                  </h4>

                  {(details?.tickets || []).length === 0 ? (
                    <div className="text-xs text-slate-500 italic py-8 text-center">Thành viên này chưa gửi ticket hỗ trợ nào.</div>
                  ) : (
                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                      {details.tickets.map((t) => (
                        <div key={t._id} className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/5 space-y-2 text-xs shadow-sm">
                          <div className="flex items-center justify-between">
                            <div className="font-bold text-slate-900 dark:text-white">{t.subject || 'Ticket Yêu cầu Hỗ trợ'}</div>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              t.status === 'resolved' ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                            }`}>
                              {t.status === 'resolved' ? 'Đã giải quyết' : 'Chờ xử lý'}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300">{t.message}</p>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-200/50 dark:border-white/5">
                            <span>Ngày tạo: {new Date(t.createdAt).toLocaleString('vi-VN')}</span>
                            <button
                              type="button"
                              onClick={() => handleAIDraftReply(t._id)}
                              disabled={aiDraftLoading && replyingTicketId === t._id}
                              className="px-3 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all flex items-center gap-1"
                            >
                              <span className="material-symbols-outlined text-xs">auto_awesome</span>
                              <span>{aiDraftLoading && replyingTicketId === t._id ? 'Đang AI soạn...' : 'AI Soạn câu trả lời 1-Click'}</span>
                            </button>
                          </div>

                          {replyingTicketId === t._id && aiDraftReply && (
                            <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-xs text-indigo-900 dark:text-indigo-200 space-y-2 mt-2 animate-fadeIn">
                              <div className="font-bold flex items-center gap-1 text-indigo-500">
                                <span className="material-symbols-outlined text-sm">psychology</span> Phản hồi đề xuất bởi AI Brain:
                              </div>
                              <p className="whitespace-pre-line">{aiDraftReply}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: DIRECT EMAIL COMPOSER */}
              {activeTab === 'email' && (
                <div className="space-y-6">
                  <form onSubmit={handleSendDirectEmail} className="p-6 rounded-3xl bg-cyan-500/10 border border-cyan-500/30 space-y-4 shadow-lg">
                    <h4 className="text-sm font-bold text-cyan-800 dark:text-cyan-300 flex items-center gap-2">
                      <span className="material-symbols-outlined text-cyan-500">mail</span> Gửi Email Trực tiếp đến {bio.email}
                    </h4>
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Tiêu đề Email (Subject) *</label>
                      <input
                        type="text"
                        placeholder="Ví dụ: Thông báo quan trọng về tài khoản của bạn"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-full bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-cyan-500 font-bold"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Nội dung hướng dẫn / Thông điệp *</label>
                      <textarea
                        rows={5}
                        placeholder="Nhập nội dung chi tiết muốn gửi tới thành viên này..."
                        value={emailInstructions}
                        onChange={(e) => setEmailInstructions(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-cyan-500 font-medium"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={emailSending}
                      className="px-6 py-2.5 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs transition-all flex items-center gap-2 disabled:opacity-50 shadow-md active:scale-95"
                    >
                      {emailSending && <span className="material-symbols-outlined animate-spin text-sm">sync</span>}
                      <span>Gửi Email Trực tiếp Ngay</span>
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 6: SECURITY & EMERGENCY LOCK/UNLOCK */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div className="p-5 rounded-3xl bg-rose-500/10 border border-rose-500/30 space-y-3 shadow-md">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-rose-800 dark:text-rose-300 flex items-center gap-2">
                          <span className="material-symbols-outlined text-rose-500">shield</span> Trạng thái An ninh &amp; Khóa Khẩn cấp
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          Tổng sự cố an ninh liên quan: <strong className="text-rose-600 dark:text-rose-400">{details?.securityCount || 0} Sự cố</strong>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleRevokeSession}
                        className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold transition-all shadow-md active:scale-95"
                      >
                        Đăng xuất Cưỡng chế Ngay
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
