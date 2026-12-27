// Chữ của trang chủ. generate-seo.mjs đọc cùng tệp này, nên bản tĩnh và bản React luôn giống nhau.
// Chỉ giới thiệu: không giá, không so sánh với bên khác. Đừng nhắc SEO/AEO trên trang: việc đó làm trong mã, không đem ra khoe.
export const HOME = {
  vi: {
    seoTitle: "Làm website cho quán nhỏ và cá nhân | Hugo Studio",
    meta: "Làm website cho quán nhỏ, nhóm bạn và cá nhân: dễ đọc, nhẹ trên điện thoại. Cuộn xem một ngày ở con hẻm Sài Gòn. Dự án cá nhân, phi lợi nhuận.",
    keywords: "làm website, thiết kế website, làm website cho quán nhỏ, website quán cà phê, website tiệm bánh, website tiệm hoa, website cá nhân, website giới thiệu, website một trang, landing page, website câu lạc bộ, website nhiếp ảnh, website có lịch hẹn, làm web Sài Gòn, làm web TP.HCM, tạo mã QR miễn phí, Hugo Studio, Hugo Wishpax, Hugo Lab, QR Hugo, Kairo",
    h1: ["Quán bạn", "tên gì?"], lede: "Viết lên bảng hiệu rồi cuộn xuống.", talk: "Kể mình nghe về quán bạn", see: "Xem ba kiểu website",
    // Phim cuộn: tên mẫu trên bảng hiệu, bốn cảnh [giờ, câu lớn, câu nhỏ], chữ trong trang web trên điện thoại.
    film: { sign: "Tên quán của bạn", names: ["Cà Phê Cô Ba", "Tiệm Hoa Lam", "Bánh Mì Mây"], page: ["Mở 6:30 – 22:00", "Hẻm 12, đường Hoa Sữa", "Chỉ đường", "Nhắn quán", "Hôm nay có gì"],
      scenes: [["6:30", "Kéo cửa lên.", "Khách quen thuộc đường. Khách mới thì chưa biết hẻm này."], ["15:00", "Trời đổ mưa.", "Cả hẻm nằm nhà, tay cầm điện thoại."], ["18:00", "Quán mở thêm một cánh cửa.", "Cánh cửa này nằm trong túi của mọi người."], ["23:00", "Cửa sắt kéo xuống. Trang vẫn sáng.", "Mình làm website cho quán nhỏ, nhóm bạn và cá nhân."]] },
    kinds: "Ba kiểu website", kindsLede: "Chạm thử từng món để biết mỗi kiểu làm được gì.", gets: "Trang có gì",
    how: { q: "Một trang web tử tế trông thế nào?", a: "Khách mở ra là biết bạn là ai, thấy ngay thứ họ cần, và trang tải xong trước khi họ kịp chán.",
      list: [["Mở ra là hiểu", "Câu đầu tiên nói bạn là ai, ở đâu, làm gì."], ["Hỏi là có", "Giờ mở cửa, đường đi, cách liên hệ nằm đúng chỗ khách tìm."], ["Nhẹ như tờ giấy", "Máy cũ, mạng yếu vẫn đọc được."], ["Nói giọng của bạn", "Viết như bạn đang tiếp khách, không như tờ rơi."]] },
    steps: "Từ ý tưởng tới trang chạy", stepList: [["Bạn kể", "Bạn là ai, khách hay hỏi gì."], ["Mình phác", "Xem trước trang trên điện thoại của bạn."], ["Mình làm", "Viết mã, gắn dữ liệu, thử trên nhiều máy."], ["Bạn giữ chìa khoá", "Tên miền và nơi lưu trữ đứng tên bạn."]],
    works: "Dự án đã làm", tools: "Tiện ích miễn phí", faq: "Hỏi đáp", contact: "Bạn đang nghĩ tới trang nào?", season: ["Làng Giáng Sinh đang mở cửa", "Vào làng chơi", "Dạo phố tuyết 3D, chơi trò chơi, nghe ông già Noel kể chuyện và đón năm mới. Mở tới hết ngày 6 tháng 1."],
  },
  en: {
    seoTitle: "Websites for Small Places and People | Hugo Studio",
    meta: "Websites for small shops, clubs and people: easy to read, light on phones. Scroll through one day in a Saigon alley. A personal, nonprofit project by Hugo Wishpax.",
    keywords: "website design, small business website, café website, bakery website, flower shop website, personal website, portfolio website, one-page website, landing page, club website, photographer website, website with appointments, web developer in Saigon, web developer in Ho Chi Minh City, free QR code generator, Hugo Studio, Hugo Wishpax, Hugo Lab, QR Hugo, Kairo",
    h1: ["What's your", "shop called?"], lede: "Paint it on the sign, then scroll.", talk: "Tell me about your shop", see: "See three kinds of site",
    // Phim cuộn: tên mẫu trên bảng hiệu, bốn cảnh [giờ, câu lớn, câu nhỏ], chữ trong trang web trên điện thoại.
    film: { sign: "Your shop's name", names: ["Miss Ba's Coffee", "Lam's Flowers", "Cloud Bakery"], page: ["Open 6:30 – 22:00", "Alley 12, Milkwood Street", "Directions", "Message us", "Today's menu"],
      scenes: [["6:30", "Shutters up.", "Regulars know the way. New faces don't, yet."], ["15:00", "Here comes the rain.", "The whole alley stays in, phone in hand."], ["18:00", "One more door opens.", "This one fits in everyone's pocket."], ["23:00", "The shutter is down. The page is still lit.", "I make websites for small shops, clubs and people."]] },
    kinds: "Three kinds of website", kindsLede: "Touch each one to see what it can do.", gets: "What is in it",
    how: { q: "What does a good website look like?", a: "Visitors know who you are the moment it opens, find what they came for, and never wait for it to load.",
      list: [["Clear at first glance", "The first line says who you are, where, and what you do."], ["Ask and it is there", "Hours, directions and contact sit where people look."], ["Light as paper", "It opens on old phones and weak signal."], ["Sounds like you", "Written the way you greet guests, not like a flyer."]] },
    steps: "From idea to live site", stepList: [["You tell", "Who you are and what visitors ask."], ["I sketch", "You preview it on your own phone."], ["I build", "Code, labelled data, tests on many devices."], ["You hold the keys", "Domain and hosting are in your name."]],
    works: "Finished projects", tools: "Free tools", faq: "Q&A", contact: "What page do you have in mind?", season: ["The Christmas village is open", "Walk in", "Stroll the snowy 3D streets, play games, hear Santa's stories and welcome the new year. Open through January 6."],
  },
  zh: {
    seoTitle: "为小店和个人制作网站 | Hugo Studio",
    meta: "为小店、社团和个人制作网站：容易读懂，手机打开很轻快。向下滑动，看看西贡小巷的一天。这是 Hugo Wishpax 的个人非营利项目，本站只作介绍，欢迎留言说说你的想法。",
    keywords: "网站制作, 网站设计, 小店网站, 咖啡馆网站, 面包店网站, 花店网站, 个人网站, 作品集网站, 单页网站, 落地页, 社团网站, 摄影师网站, 预约网站, 西贡网站开发, 胡志明市网站开发, 免费二维码生成器, Hugo Studio, Hugo Wishpax, Hugo Lab, QR Hugo, Kairo",
    h1: ["你的小店叫什么？"], lede: "写在招牌上，再往下滑。", talk: "说说你的小店", see: "看三种网站",
    // Phim cuộn: tên mẫu trên bảng hiệu, bốn cảnh [giờ, câu lớn, câu nhỏ], chữ trong trang web trên điện thoại.
    film: { sign: "你的店名", names: ["三姐咖啡", "小岚花店", "云朵面包"], page: ["营业 6:30 – 22:00", "桂花街 12 巷", "怎么走", "发消息", "今日供应"],
      scenes: [["6:30", "拉起卷帘门。", "熟客认得路，新客还不知道这条巷子。"], ["15:00", "下雨了。", "整条巷子都待在家里，手里拿着手机。"], ["18:00", "又开了一扇门。", "这一扇，装在每个人的口袋里。"], ["23:00", "卷帘门拉下了，网页还亮着。", "我为小店、社团和个人制作网站。"]] },
    kinds: "三种网站", kindsLede: "点一点，看看每种能做什么。", gets: "里面有什么",
    how: { q: "一个好网站是什么样的？", a: "一打开就知道你是谁，马上找到想要的，还没等烦就已经加载好。",
      list: [["一看就懂", "第一句话说清你是谁、在哪里、做什么。"], ["想问就有", "营业时间、路线、联系方式都在该在的位置。"], ["轻得像纸", "旧手机、弱信号也能打开。"], ["像你在说话", "像你招呼客人那样写，不像传单。"]] },
    steps: "从想法到上线", stepList: [["你来讲", "你是谁，访客常问什么。"], ["我来画", "在你自己的手机上预览。"], ["我来做", "写代码、标注数据、多设备测试。"], ["钥匙归你", "域名和托管都登记在你名下。"]],
    works: "已完成的项目", tools: "免费工具", faq: "问答", contact: "你想做一个什么样的网页？", season: ["圣诞村开放中", "进村逛逛", "漫步 3D 雪街，玩游戏，听圣诞老人讲故事，一起迎接新年。开放至 1 月 6 日。"],
  },
};
