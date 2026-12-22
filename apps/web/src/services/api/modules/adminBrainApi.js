const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const adminBrainApi = {
  /**
   * Lấy báo cáo chẩn đoán an ninh & hệ thống từ AI Brain
   */
  async getDiagnosis() {
    const res = await fetch(`${API_BASE}/admin/brain/diagnose`, {
      credentials: 'include'
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không thể lấy báo cáo chẩn đoán từ Bộ Não AI');
    }
    return res.json();
  },

  /**
   * Trò chuyện và ra lệnh cho Bộ Não AI
   */
  async sendPrompt(prompt, extraContext = null) {
    const res = await fetch(`${API_BASE}/admin/brain/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ prompt, extraContext })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Lỗi gửi lệnh đến Bộ Não AI');
    }
    return res.json();
  },

  /**
   * Tự động soạn phản hồi ticket
   */
  async draftTicketReply(ticketId) {
    const res = await fetch(`${API_BASE}/admin/brain/draft-reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ ticketId })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không thể tạo phản hồi tự động');
    }
    return res.json();
  },


  /**
   * Lấy chi tiết hồ sơ người dùng (Bio, Security, Tickets)
   */
  async getUserDetails(userId) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/details`, {
      credentials: 'include'
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không thể lấy thông tin chi tiết người dùng');
    }
    return res.json();
  },

  /**
   * Hàng đợi việc chờ duyệt toàn hệ thống: kháng nghị mở khoá, phiếu hỗ trợ đang mở.
   */
  async getWorkQueue(limit = 50) {
    const res = await fetch(`${API_BASE}/admin/queue?limit=${limit}`, { credentials: 'include' });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không tải được hàng đợi');
    }
    return res.json();
  },

  /**
   * Hồ sơ 360° của một người dùng: hỗ trợ, an ninh, thiết bị, học tập.
   */
  async getUserOverview(userId) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/overview`, {
      credentials: 'include'
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không thể lấy hồ sơ người dùng');
    }
    return res.json();
  },

  /** Duyệt hoặc từ chối một đơn kháng nghị mở khoá. `decision`: approve | reject */
  async reviewAppeal(userId, appealId, decision, note = '') {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/appeal/${appealId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ decision, note })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không xử lý được đơn kháng nghị');
    }
    return res.json();
  },

  /**
   * Thu hồi phiên làm việc người dùng
   */
  async revokeUserSession(userId) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/revoke-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include'
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không thể thu hồi phiên làm việc');
    }
    return res.json();
  },

  /**
   * Gửi email trực tiếp người dùng từ Admin Panel
   */
  async sendDirectUserEmail(userId, { subject, htmlMessage, instructions }) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ subject, htmlMessage, instructions })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không thể gửi email trực tiếp');
    }
    return res.json();
  },

  /**
   * Chỉnh sửa thông tin thành viên và gia hạn thời hạn sử dụng (expiresAt)
   */
  async updateUserProfileAndExpiration(userId, updateData) {
    const res = await fetch(`${API_BASE}/admin/users/${userId}/update-profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(updateData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không thể cập nhật hồ sơ người dùng');
    }
    return res.json();
  },
};

export default adminBrainApi;
