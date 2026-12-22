/**
 * Điều khoản, chính sách bảo mật, quy định ủng hộ — NGUỒN DUY NHẤT cho /terms,
 * /privacy, /donate, Cài đặt thành viên và trang tĩnh (scripts/generate-seo.mjs).
 *
 * Chỉ ghi điều code THẬT SỰ làm. Thêm bên thứ ba, thêm loại dữ liệu, đổi cách
 * xoá tài khoản thì sửa ở đây cùng lúc. Mỗi mục: { h: tiêu đề, p?: [đoạn], li?: [gạch đầu dòng] }.
 */

export const LEGAL_UPDATED = "2026-12-22";
const CONTACT = "contact@hugowishpax.studio";

const vi = {
  donate: {
    title: "Quy định ủng hộ",
    sections: [
      { h: "Ủng hộ", li: [
        "Ủng hộ là tự nguyện, không đổi lấy hàng hoá, dịch vụ hay quyền lợi. Tiền dùng để trả máy chủ và tên miền.",
        "Hugo Studio là dự án của một cá nhân, không phải quỹ từ thiện và không xuất biên nhận từ thiện.",
        "Mỗi lần từ 20.000 đến 100.000.000 VNĐ. Người ủng hộ từ đủ 18 tuổi, dùng tiền hợp pháp của mình.",
        "Từ 10.000.000 VNĐ, cần thêm họ tên, email và số điện thoại để đối soát.",
      ] },
      { h: "Hoàn tiền", li: [
        `Chuyển nhầm, chuyển trùng hoặc sai số tiền: gửi biểu mẫu bên dưới trong 7 ngày, kèm mã PayOS, số tiền và thời gian. Cần gửi chứng từ thì viết tới ${CONTACT}.`,
        "Yêu cầu nào cũng được xem và trả lời qua email. Khoản được duyệt trả về nơi đã chuyển. Đổi ý sau khi chuyển thì thường không hoàn.",
        "Không gửi mật khẩu, OTP hay thông tin đăng nhập ngân hàng cho bất kỳ ai, kể cả Hugo Studio.",
      ] },
      { h: "Dữ liệu", li: [
        "Việc chuyển tiền diễn ra ở PayOS và ngân hàng. Hugo Studio lưu số tiền, mã, thời điểm và tên người chuyển để đối soát; tên không hiện công khai.",
        "Biểu mẫu nhận một yêu cầu mỗi địa chỉ mạng. Địa chỉ đó được lưu ở dạng băm một chiều.",
      ] },
    ],
  },
  terms: {
    title: "Điều khoản sử dụng",
    intro: "Áp dụng cho hugowishpax.studio và tài khoản Hugo Studio. Dùng trang hoặc tạo tài khoản nghĩa là đồng ý với các điều dưới đây.",
    sections: [
      { h: "Hugo Studio là gì", p: [
        "Một dự án cá nhân, phi lợi nhuận, do Hugo Wishpax phát hành và vận hành, thuộc hệ sinh thái Hugo Studio cùng Kairo, QR Hugo và trang học tập. Trang này chỉ giới thiệu: không bán hàng, không nhận đặt mua hay thanh toán.",
      ] },
      { h: "Một tài khoản", li: [
        "Tài khoản Hugo Studio dùng để đăng nhập các ứng dụng trong hệ sinh thái có nút “Đăng nhập bằng Hugo Studio”. Không cần tạo tài khoản riêng ở từng nơi.",
        "Mỗi ứng dụng chỉ nhận phần dữ liệu ghi trên màn hình xin phép. Ngắt kết nối bất cứ lúc nào trong tài khoản Hugo Studio.",
        "Người dùng từ đủ 14 tuổi. Dưới 16 tuổi cần cha mẹ hoặc người giám hộ đồng ý.",
        `Tài khoản mới dùng được 365 ngày. Hết hạn thì khoá lại, dữ liệu vẫn còn; viết tới ${CONTACT} để mở tiếp, không mất phí.`,
        "Hãy giữ an toàn tài khoản Google và khoá đăng nhập (passkey) của mình.",
      ] },
      { h: "Nội dung đăng lên", li: [
        "Nội dung vẫn thuộc về người đăng. Hugo Studio chỉ lưu và hiển thị nó đúng nơi người đăng chọn.",
        "Không đăng nội dung trái pháp luật, xâm phạm bản quyền, quấy rối, lừa đảo, khiêu dâm hoặc thông tin riêng của người khác.",
        "Bài trên Today được máy lọc trước. Nội dung vi phạm bị ẩn; tái phạm có thể bị khoá tài khoản.",
        `Báo nội dung vi phạm hoặc xin xem lại quyết định: ${CONTACT}.`,
      ] },
      { h: "Dành cho người viết ứng dụng", li: [
        "Khoá bí mật chỉ hiện một lần. Lộ khoá thì đổi khoá mới ngay trong mục Nhà phát triển.",
        "Chỉ xin quyền ứng dụng cần, và nói rõ dùng để làm gì. Ứng dụng lạm dụng dữ liệu sẽ bị tắt.",
      ] },
      { h: "Giới hạn", p: [
        "Mọi thứ miễn phí và được cung cấp như hiện có. Một người vận hành nên có lúc gián đoạn; hãy giữ bản sao cho dữ liệu quan trọng. Khi một tính năng ngừng, trang sẽ báo trước.",
      ] },
      { h: "Luật áp dụng", p: [
        `Pháp luật Việt Nam. Điều khoản thay đổi thì ngày cập nhật ở đầu trang đổi theo, thay đổi lớn được báo trong ứng dụng. Liên hệ: ${CONTACT}.`,
      ] },
    ],
  },
  privacy: {
    title: "Chính sách bảo mật",
    intro: "Hugo Studio giữ dữ liệu nào, để làm gì, và cách xem, sửa hoặc xoá chúng.",
    sections: [
      { h: "Ai chịu trách nhiệm", p: [
        `Hugo Wishpax, cá nhân phát hành và vận hành Hugo Studio. Mọi yêu cầu về dữ liệu gửi tới ${CONTACT}, trả lời trong 72 giờ.`,
      ] },
      { h: "Dữ liệu được giữ", li: [
        "Đăng nhập: email, tên, ảnh từ Google, và khoá công khai passkey. Vân tay, khuôn mặt nằm lại trên máy.",
        "Ngày sinh, để kiểm tra độ tuổi.",
        "Phần tự điền, có thể bỏ trống hoặc xoá: ảnh, giới thiệu, liên kết, thành tích, số điện thoại, địa chỉ.",
        "Những gì làm trong ứng dụng: trang Bio, bài Today, yêu cầu hỗ trợ, ứng dụng đã kết nối.",
        "An ninh: địa chỉ mạng (IP), vị trí ước lượng từ IP, loại thiết bị. Vị trí chính xác chỉ đọc khi được cho phép.",
      ] },
      { h: "Dùng để làm gì", li: [
        "Đăng nhập và cho các tính năng hoạt động.",
        "Kiểm tra độ tuổi, phát hiện đăng nhập lạ, chặn tấn công, lọc nội dung vi phạm.",
        "Gửi những thông báo đã được bật. Không gửi email quảng cáo.",
        "Không bán, không cho thuê dữ liệu. Không có quảng cáo.",
      ] },
      { h: "Khi kết nối ứng dụng", li: [
        "Đăng nhập Kairo, trang học tập hay ứng dụng khác bằng Hugo Studio thì ứng dụng đó nhận tên, ảnh và email, đúng như màn hình xin phép đã ghi.",
        "Quyền “nhà phát triển” cho ứng dụng quản lý thay các khoá và ứng dụng của chủ tài khoản, và chỉ có khi được đồng ý.",
        "Hugo Studio không nhận mật khẩu hay dữ liệu riêng bên trong ứng dụng kia.",
        "Ngắt kết nối trong mục Nhà phát triển của tài khoản. Quyền truy cập mất hiệu lực ngay.",
      ] },
      { h: "Cookie", li: [
        "Luôn cần: cookie đăng nhập, và ghi nhớ ngôn ngữ, giao diện, tiến độ trò chơi ngay trên máy.",
        "Chỉ khi được cho phép: đếm lượt xem trang và nhận báo cáo lỗi. Đổi lựa chọn ở chân trang.",
      ] },
      { h: "Bên xử lý thay", p: [
        "Mỗi bên chỉ nhận phần cần cho việc của mình. Phần lớn máy chủ ở nước ngoài.",
      ], li: [
        "Máy chủ và lưu trữ: Vercel, Render, MongoDB Atlas, Cloudflare, Cloudinary (ảnh).",
        "Google: đăng nhập; Gemini đọc bài Today, yêu cầu hỗ trợ và ảnh minh chứng để lọc hoặc trả lời.",
        "PayOS: khoản ủng hộ. Resend: gửi email. Telegram: báo việc cần xử lý cho người vận hành.",
        "Sentry: báo cáo lỗi. ipinfo, ip-api: tra khu vực từ IP. OpenStreetMap: đổi điểm trên bản đồ thành địa chỉ.",
        "Apple, Google, Mozilla: chuyển thông báo đẩy.",
      ] },
      { h: "Giữ bao lâu, xoá thế nào", li: [
        "Giữ đến khi tài khoản bị xoá. Địa chỉ chi tiết và toạ độ được mã hoá.",
        "Xoá trong Cài đặt → Xoá tài khoản: mọi dữ liệu bị xoá, chỉ còn một mã băm của email để chặn lập lại tài khoản liên tục.",
        "Xem và sửa dữ liệu trong Tài khoản. Muốn nhận bản sao, rút đồng ý hoặc khiếu nại thì viết email.",
      ] },
      { h: "Người dưới 18 tuổi", p: [
        "Không nhận người dưới 14 tuổi. Dưới 16 tuổi cần cha mẹ hoặc người giám hộ đồng ý. Thông tin của người dưới 18 tuổi không hiện đầy đủ công khai.",
      ] },
    ],
  },
};

const en = {
  donate: {
    title: "Donation rules",
    sections: [
      { h: "Donating", li: [
        "Donations are voluntary and buy no goods, services or benefits. The money pays for servers and domain names.",
        "Hugo Studio is one person's project, not a charity, and issues no charity receipts.",
        "Each donation is 20,000 to 100,000,000 VND. Donors must be 18 or older and use their own lawful money.",
        "From 10,000,000 VND we also ask for a name, email and phone number for reconciliation.",
      ] },
      { h: "Refunds", li: [
        `Sent by mistake, twice or in the wrong amount: use the form below within 7 days with the PayOS code, amount and time. To send documents, write to ${CONTACT}.`,
        "Every request is read and answered by email. Approved refunds go back where they came from. A change of mind is usually not refunded.",
        "Never send a password, OTP or bank sign-in to anyone, Hugo Studio included.",
      ] },
      { h: "Data", li: [
        "The transfer happens at PayOS and your bank. Hugo Studio keeps the amount, code, time and sender name for reconciliation; the name is not public.",
        "The form accepts one request per network address, stored as a one-way hash.",
      ] },
    ],
  },
  terms: {
    title: "Terms of Use",
    intro: "These apply to hugowishpax.studio and Hugo Studio accounts. Using the site or creating an account means you agree to them.",
    sections: [
      { h: "What Hugo Studio is", p: [
        "A personal, nonprofit project published and run by Hugo Wishpax, part of the Hugo Studio ecosystem with Kairo, QR Hugo and the learning site. This site only introduces: it sells nothing and takes no orders or payments.",
      ] },
      { h: "One account", li: [
        "A Hugo Studio account signs you in to ecosystem apps that show “Sign in with Hugo Studio”. No separate account is needed for each.",
        "Each app receives only what its permission screen lists. Disconnect it any time from your Hugo Studio account.",
        "You must be 14 or older. Under 16, a parent or guardian must agree.",
        `A new account lasts 365 days. After that it is locked, not deleted; write to ${CONTACT} to reopen it, free of charge.`,
        "Keep your Google account and passkeys safe.",
      ] },
      { h: "What you post", li: [
        "It stays yours. Hugo Studio only stores and shows it where you chose to put it.",
        "Do not post anything unlawful, infringing, harassing, fraudulent or sexual, or other people's private details.",
        "Today posts are filtered automatically. Violations are hidden; repeated ones can lock an account.",
        `Report a violation or ask for a second look: ${CONTACT}.`,
      ] },
      { h: "For app makers", li: [
        "A secret key is shown once. If it leaks, replace it straight away under Developer.",
        "Ask only for the permissions you need and say what they are for. Apps that misuse data are switched off.",
      ] },
      { h: "Limits", p: [
        "Everything is free and provided as it is. One person runs it, so interruptions happen; keep a copy of anything important. Features that end are announced first.",
      ] },
      { h: "Law", p: [
        `Vietnamese law applies. When these terms change, the date at the top changes too, and larger changes are announced in the app. Contact: ${CONTACT}.`,
      ] },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro: "What data Hugo Studio keeps, why, and how to see, correct or delete it.",
    sections: [
      { h: "Who is responsible", p: [
        `Hugo Wishpax, the individual who publishes and runs Hugo Studio. Send data requests to ${CONTACT}; you get a reply within 72 hours.`,
      ] },
      { h: "What is kept", li: [
        "Sign-in: email, name and photo from Google, and passkey public keys. Fingerprints and faces stay on your device.",
        "Birth date, to check age.",
        "Details you may add, leave empty or remove: photo, bio, links, achievements, phone number, address.",
        "What you do in the apps: Bio page, Today posts, support requests, connected apps.",
        "Security: IP address, approximate location from it, device type. Exact location is read only with permission.",
      ] },
      { h: "Why", li: [
        "To sign you in and make features work.",
        "To check age, notice unusual sign-ins, stop attacks and filter violations.",
        "To send the notifications you turned on. No marketing email.",
        "Data is never sold or rented. There are no ads.",
      ] },
      { h: "When you connect an app", li: [
        "Signing in to Kairo, the learning site or another app with Hugo Studio gives that app your name, photo and email, exactly as its permission screen says.",
        "The “developer” permission lets an app manage your keys and apps for you, and only after you agree.",
        "Hugo Studio receives no password or private data from inside the other app.",
        "Disconnect under Developer in your account. Access ends immediately.",
      ] },
      { h: "Cookies", li: [
        "Always needed: the sign-in cookie, and your language, theme and game progress stored on your device.",
        "Only if you allow it: counting page visits and receiving error reports. Change your choice at the bottom of the page.",
      ] },
      { h: "Who processes data for us", p: [
        "Each receives only what its job needs. Most servers are outside Vietnam.",
      ], li: [
        "Hosting and storage: Vercel, Render, MongoDB Atlas, Cloudflare, Cloudinary (images).",
        "Google: sign-in; Gemini reads Today posts, support requests and proof images to filter or answer them.",
        "PayOS: donations. Resend: email. Telegram: alerts the operator to things that need attention.",
        "Sentry: error reports. ipinfo, ip-api: region from an IP address. OpenStreetMap: turns a map point into an address.",
        "Apple, Google, Mozilla: deliver push notifications.",
      ] },
      { h: "How long, and how to delete", li: [
        "Until the account is deleted. Detailed addresses and coordinates are encrypted.",
        "Settings → Delete account removes everything except a hash of the email, kept to stop repeated re-registration.",
        "See and correct your data under Account. For a copy, to withdraw consent or to complain, write to us.",
      ] },
      { h: "Under 18", p: [
        "Nobody under 14 is accepted. Under 16, a parent or guardian must agree. Details of people under 18 are never fully public.",
      ] },
    ],
  },
};

const zh = {
  donate: {
    title: "捐助规定",
    sections: [
      { h: "捐助", li: [
        "捐助完全自愿，不换取商品、服务或权益。款项用于支付服务器和域名。",
        "Hugo Studio 是个人项目，不是慈善机构，不提供慈善收据。",
        "每次 20,000 至 100,000,000 越南盾。捐助人须年满 18 岁，并使用本人合法资金。",
        "达到 10,000,000 越南盾时，需补充姓名、邮箱和电话用于对账。",
      ] },
      { h: "退款", li: [
        `误转、重复转账或金额错误：请在 7 天内提交下方表单，并注明 PayOS 编号、金额和时间。需附证明时请写信至 ${CONTACT}。`,
        "每个请求都会查看并通过邮件回复。获批款项退回原付款来源。仅因改变主意通常不予退款。",
        "请勿将密码、验证码或银行登录信息发给任何人，包括 Hugo Studio。",
      ] },
      { h: "数据", li: [
        "转账在 PayOS 和银行完成。Hugo Studio 保存金额、编号、时间和付款人姓名用于对账，姓名不公开。",
        "表单对每个网络地址只接受一次请求，该地址以单向哈希保存。",
      ] },
    ],
  },
  terms: {
    title: "使用条款",
    intro: "适用于 hugowishpax.studio 和 Hugo Studio 账户。使用本站或创建账户即表示同意以下内容。",
    sections: [
      { h: "Hugo Studio 是什么", p: [
        "由 Hugo Wishpax 个人发布和运营的非营利项目，与 Kairo、QR Hugo 和学习网站同属 Hugo Studio 生态。本站仅作介绍：不销售商品，不接受订购或付款。",
      ] },
      { h: "一个账户", li: [
        "Hugo Studio 账户可登录生态中带有“使用 Hugo Studio 登录”的应用，无需分别注册。",
        "每个应用只会获得授权页面上列出的数据。可随时在 Hugo Studio 账户中断开连接。",
        "须年满 14 岁。未满 16 岁需父母或监护人同意。",
        `新账户可用 365 天。到期后锁定但不删除数据；写信至 ${CONTACT} 即可免费重新开启。`,
        "请妥善保管您的 Google 账户和通行密钥。",
      ] },
      { h: "您发布的内容", li: [
        "内容仍归您所有。Hugo Studio 只在您选择的位置存储和展示。",
        "请勿发布违法、侵权、骚扰、诈骗、色情内容或他人的私人信息。",
        "Today 帖子会先经自动过滤。违规内容会被隐藏，屡次违规可能锁定账户。",
        `举报违规或申请复核：${CONTACT}。`,
      ] },
      { h: "致应用开发者", li: [
        "密钥只显示一次。如有泄露，请立即在“开发者”中更换。",
        "只申请所需权限，并说明用途。滥用数据的应用会被停用。",
      ] },
      { h: "限制", p: [
        "一切免费，按现状提供。由一人运营，难免中断；重要数据请自行备份。功能停止前会提前通知。",
      ] },
      { h: "适用法律", p: [
        `适用越南法律。条款变更时，页首的更新日期会同步更改，较大变更会在应用内通知。联系：${CONTACT}。`,
      ] },
    ],
  },
  privacy: {
    title: "隐私政策",
    intro: "Hugo Studio 保存哪些数据、为何保存，以及如何查看、更正或删除。",
    sections: [
      { h: "由谁负责", p: [
        `Hugo Wishpax，发布并运营 Hugo Studio 的个人。数据相关请求请发送至 ${CONTACT}，72 小时内回复。`,
      ] },
      { h: "保存的数据", li: [
        "登录：来自 Google 的邮箱、姓名、照片，以及通行密钥的公钥。指纹和面部信息留在您的设备上。",
        "出生日期，用于核验年龄。",
        "可选填、可留空或删除：照片、简介、链接、成就、电话、地址。",
        "应用内的活动：Bio 页面、Today 帖子、支持请求、已连接的应用。",
        "安全：IP 地址、据此估算的位置、设备类型。仅在获得许可时读取精确位置。",
      ] },
      { h: "用途", li: [
        "登录并让功能正常运行。",
        "核验年龄、发现异常登录、阻止攻击、过滤违规内容。",
        "发送您已开启的通知。不发送营销邮件。",
        "不出售、不出租数据，也没有广告。",
      ] },
      { h: "连接应用时", li: [
        "使用 Hugo Studio 登录 Kairo、学习网站或其他应用时，该应用会获得您的姓名、照片和邮箱，与授权页面所列一致。",
        "“开发者”权限允许应用代您管理密钥和应用，且须经您同意。",
        "Hugo Studio 不会收到其他应用内的密码或私人数据。",
        "可在账户的“开发者”中断开连接，访问权限立即失效。",
      ] },
      { h: "Cookie", li: [
        "始终需要：登录 Cookie，以及保存在您设备上的语言、外观和游戏进度。",
        "仅在您允许时：统计页面访问量并接收错误报告。可在页脚更改选择。",
      ] },
      { h: "代为处理数据的各方", p: [
        "每一方只获得其工作所需的部分。大部分服务器位于越南境外。",
      ], li: [
        "服务器与存储：Vercel、Render、MongoDB Atlas、Cloudflare、Cloudinary（图片）。",
        "Google：登录；Gemini 读取 Today 帖子、支持请求和证明图片，用于过滤或回复。",
        "PayOS：捐助。Resend：邮件。Telegram：向运营者提醒待处理事项。",
        "Sentry：错误报告。ipinfo、ip-api：根据 IP 查询地区。OpenStreetMap：将地图点转换为地址。",
        "Apple、Google、Mozilla：传送推送通知。",
      ] },
      { h: "保存多久，如何删除", li: [
        "保存至账户被删除。详细地址和坐标经过加密。",
        "设置 → 删除账户：删除全部数据，仅保留邮箱的哈希值，以防反复注册。",
        "可在“账户”中查看和更正数据。索取副本、撤回同意或投诉，请写信。",
      ] },
      { h: "未满 18 岁", p: [
        "不接受未满 14 岁的用户。未满 16 岁需父母或监护人同意。未满 18 岁用户的信息不会完整公开。",
      ] },
    ],
  },
};

const DOCS = { vi, en, zh };

/** `kind`: "terms" | "privacy" | "donate" (hiện ở /donate). Ngôn ngữ khác rơi về tiếng Việt. */
export function legalDoc(kind, lang = "vi") {
  const code = String(lang || "vi").slice(0, 2);
  return (DOCS[code] || vi)[kind];
}
