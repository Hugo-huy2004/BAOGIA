// Eight neighbours of the two quarters: what they say, what they ask for. Lines in `hi[0]`, `help[0]`, `help[2]` and `host` are also recorded (scripts/village-voices.mjs).
import { joinTales } from "./tales.js";

/** Favours. stages: whom or what to reach, all of one stage in any order, then the next. The last one of the last stage says thanks. */
export const ERRANDS = {
  nam: { item: "bread", stages: [["ba"]] }, na: { item: "lantern", stages: [["fox"], ["na"]] }, mai: { item: "bell", late: true, stages: [["bell1", "bell2", "bell3"], ["mai"]] },
  owl: { item: "letter", stages: [["santa", "mai", "bear"], ["owl"]] }, bear: { item: "scarf", late: true, stages: [["aila"], ["bear"]] }, aila: { item: "calf", late: true, stages: [["calf"], ["aila"]] },
  diem: { item: "match", stages: [["lia"], ["diem"]] }, lua: { item: "coat", stages: [["diem"]] }, tu: { item: "cog", late: true, stages: [["cog1", "cog2", "cog3"], ["tu"]] }, phu: { item: "letter", stages: [["tu", "diem", "nam"], ["phu"]] }, lia: { item: "flame", stages: [["mai", "aila", "phu"], ["lia"]] }, ba: { item: "flower", stages: [["mai"], ["ba"]] }, fox: { item: "spark", late: true, stages: [["spark1", "spark2", "spark3"], ["fox"]] },
};
/** Who speaks the thanks when it is not the one who asked. */
export const THANKS_BY = { nam: "ba", lua: "diem" };
export const HEARTS = Object.keys(ERRANDS).length;
/** Voice of each character: which reader, how fast it is played (higher and quicker = smaller). */
export const CAST = { tu: ["pqHfZKP75CvOlQylNhV4", 0.96], diem: ["cgSgspJ2msm6clMCkdW9", 1.3], lua: ["pFZP5JQG7iQjIQuC4Bku", 1.03], phu: ["cjVigY5qzO86Huf0OWal", 0.95], lia: ["hpp4J3VqNfWAUOO0d1Us", 1.06], nam: ["XrExE9yKIg1WjnnlVkGX", 1.02], na: ["cgSgspJ2msm6clMCkdW9", 1.24], ba: ["pqHfZKP75CvOlQylNhV4", 1.04], mai: ["EXAVITQu4vr4xnSDxMaL", 1.06], aila: ["Xb7hH8MSUJpSbSDYk0k2", 1.04], bear: ["nPczCjzI2devNBz1zQrb", 0.9], owl: ["JBFqnCBsd6RMkjVDRZzb", 1.14], fox: ["FGY2WhTYpPnrIDTdsKH5", 1.26],
  sled: ["IKne3meq5aSn9XLyUdCD", 1.28], lads: ["N2lVS1w4EtoT3dr4eOWO", 1.2], kubb: ["bIHbv24MWmeRgasZH58o", 1.36], tug: ["TX3LPaxmHKxFdv7VOQHJ", 1.24], pinata: ["FGY2WhTYpPnrIDTdsKH5", 1.06], almond: ["cgSgspJ2msm6clMCkdW9", 1.36], ski: ["cjVigY5qzO86Huf0OWal", 1.38], dash: ["Xb7hH8MSUJpSbSDYk0k2", 1.3], giver: ["N2lVS1w4EtoT3dr4eOWO", 1.38] };

export const FOLK = {
  vi: {
    who: { nam: ["Bà Năm", "Xe bánh mì"], na: ["Bé Na", "Làm đèn ông sao"], ba: ["Chú Ba", "Xích lô"], mai: ["Cô Mai", "Ca đoàn"], aila: ["Aila", "Người chăn tuần lộc"], bear: ["Gấu Bông", "Canh hồ băng"], owl: ["Cú Thư", "Bưu điện Noel"], fox: ["Cáo Lửa", "Giữ cực quang"] },
    hi: {
      nam: ["Bánh mì nóng giòn đây! Lạnh không con, lại đây hơ tay nè.", "Con quay lại hả? Bánh vừa ra lò luôn.", "Đứa nhỏ tốt bụng của bà đây rồi!"], na: ["A, có khách! Bạn nhìn nè, mình tự làm đèn ông sao đó!", "Bạn lại tới chơi với mình hả?", "Bạn thân ơi! Đèn của mình sáng nhất xóm luôn!"],
      ba: ["Lên xích lô không bạn? Đi một vòng ngắm đèn, mát rượi!", "Chào bạn, hôm nay xóm đông vui ghê.", "Bữa nào chở bạn đi khắp xóm nghen!"], mai: ["Chào bạn. Bạn nghe không, chuông nhà thờ sắp ngân rồi đó.", "Bạn tới vừa kịp giờ tập hát.", "Cả ca đoàn nhắc bạn hoài đó."],
      aila: ["Suỵt, nhẹ chân thôi. Tuần lộc đang ngủ đó.", "Tuyết đêm nay êm lắm, đi dạo đi.", "Đàn tuần lộc nhận ra bạn rồi kìa."], bear: ["Ồ, chào bạn nhỏ. Ôm một cái cho ấm nào!", "Bạn nhỏ lại tới rồi. Ôm nữa nhé?", "Khăn ấm quá. Mũi mình hết lạnh rồi!"],
      owl: ["Hú hú! Bưu điện Ông già Noel xin nghe. Bạn gửi thư cho ai?", "Hú! Thư vẫn bay đều, bạn yên tâm.", "Hú hú! Người đưa thư cừ nhất tới rồi."], fox: ["Nhìn lên trời đi! Đuôi mình quẹt một cái là trời sáng xanh đó!", "Tối nay trời trong, ngắm cực quang là nhất.", "Bạn mang ánh sáng đi thật à? Thích quá!"],
    },
    asks: {
      nam: [["Bánh mì có gì đặc biệt?", "Vỏ mỏng, giòn rụm. Từ “banh mi” có trong từ điển Oxford từ năm 2011 đó con."], ["Giáng Sinh ở xóm mình vui không bà?", "Vui chứ! Nhà nào cũng treo đèn, rồi cả xóm rủ nhau đi coi hang đá."], ["Sao bà bán khuya vậy?", "Còn người đi chơi là bà còn mở. Trời lạnh, có ổ bánh nóng cầm tay thương lắm."]],
      na: [["Làm đèn ông sao thế nào?", "Vót tre thành hai ngôi sao, ghép lại cho phồng, dán giấy kiếng màu. Xong!"], ["Sao đèn lại năm cánh?", "Vì mình đếm tới năm là hết một bàn tay! Bà mình bảo ngôi sao dẫn đường đêm Giáng Sinh."], ["Na mơ ước gì?", "Một cái đèn to bằng nhà! Cái ở giữa xóm là gần bằng rồi đó."]],
      ba: [["Xích lô chạy được bao lâu rồi?", "Lâu lắm! Khách ngồi trước, chú đạp sau, nên khách ngắm phố trọn vẹn nhất."], ["Chỗ nào đẹp nhất hả chú?", "Hang đá góc kia. Đứng yên một chút, nghe rơm thơm lắm."], ["Trời lạnh chú có mệt không?", "Đạp một hồi là ấm liền. Người buồn chở một vòng cũng hết buồn!"]],
      mai: [["Nhà thờ này xây bằng gì?", "Bằng đá đó bạn. Ở Ninh Bình có nhà thờ đá Phát Diệm, mái cong như mái đình, đẹp lắm."], ["Hang đá có ý nghĩa gì?", "Nhắc mình nhớ đêm Giáng Sinh đầu tiên: một nơi nhỏ bé mà ấm áp."], ["Ca đoàn hát bài gì?", "“Đêm Thánh Vô Cùng”. Bài hát sinh ra ở Áo, giờ cả thế giới cùng hát."]],
      aila: [["Lều này là lều gì?", "Lavvu, lều của người Sámi. Dựng nhanh, chịu gió giỏi, khói bay ra trên đỉnh."], ["Mắt tuần lộc đổi màu thật à?", "Thật! Mùa hè ánh vàng, mùa đông ánh xanh, để nhìn rõ trong bóng tối."], ["Tuần lộc cái có sừng không?", "Có chứ, và giữ sừng suốt mùa đông. Nên đàn kéo xe của Ông già Noel chắc nhiều cô lắm!"]],
      bear: [["Lông gấu Bắc Cực màu trắng à?", "Từng sợi thì trong suốt! Ánh sáng làm nó trắng. Còn da mình đen thui nha."], ["Bạn câu được gì chưa?", "Một chiếc ủng. Rồi chiếc ủng còn lại. Giờ mình có một đôi!"], ["Sao bạn hay ôm mọi người thế?", "Vì một cái ôm chia đôi cái lạnh, mà nhân đôi cái ấm."]],
      owl: [["Có bưu điện Noel thật không?", "Có! Ở Rovaniemi, Phần Lan, ngay trên vòng Bắc Cực. Thư khắp nơi bay về đó."], ["Bạn đọc hết thư à?", "Mình chỉ đọc địa chỉ thôi. Điều ước là chuyện riêng của mỗi người."], ["Lá thư nào làm bạn nhớ nhất?", "Một bạn nhỏ viết: con không xin gì, con chỉ hỏi ông có khoẻ không."]],
      fox: [["Cực quang là gì vậy?", "Hạt từ Mặt Trời gặp không khí trên cao rồi phát sáng. Nhưng người Phần Lan có cách kể hay hơn…"], ["Cách kể hay hơn là sao?", "Họ gọi cực quang là “lửa cáo”. Một chú cáo chạy trên tuyết, đuôi quẹt lên trời thành ánh sáng!"], ["Bạn có lạnh không?", "Đuôi mình là cái chăn. Cuộn lại một vòng là ngủ ngon."]],
    },
    help: {
      nam: ["Con giúp bà mang ổ bánh này cho chú Ba nha? Còn nóng hổi!", "Mang bánh mì cho Chú Ba", "Trời ơi, bánh còn nóng! Cảm ơn bạn, bụng chú hết réo rồi."], na: ["Đèn của mình tắt rồi. Bạn xin Cáo Lửa chút ánh sáng giúp mình nha?", "Thắp đèn cho Bé Na bằng ánh cực quang", "Oa, đèn sáng màu cực quang luôn! Mình thương bạn nhất!"], mai: ["Ba chiếc chuông lạc ngoài quảng trường rồi. Bạn tìm giúp mình nhé?", "Tìm ba chiếc chuông ở quảng trường lớn", "Đủ ba chiếc rồi! Bạn nghe này, tiếng chuông cảm ơn bạn đó."],
      owl: ["Tuyết dày quá, cánh mình mỏi. Bạn đưa giúp ba lá thư nhé?", "Đưa thư cho Ông già Noel, Cô Mai và Gấu Bông", "Hú hú! Ba lá thư, ba nụ cười. Bạn giỏi quá!"], bear: ["Mũi mình lạnh quá. Bạn hỏi Aila mượn giúp mình chiếc khăn nhé?", "Mượn khăn của Aila cho Gấu Bông", "Ấm quá đi! Lại đây, mình ôm bạn một cái thật to."], aila: ["Chú tuần lộc con đi lạc sang Xóm Việt rồi. Bạn dẫn về giúp tôi nhé?", "Dẫn tuần lộc con ở Xóm Việt về với Aila", "Về rồi! Bé con thích bạn lắm, nó cứ dụi vào tay bạn kìa."],
    },
    mid: { fox: "Đuôi quẹt một cái… sáng rồi đó!", aila: "Khăn đây, tôi đan hồi đầu đông.", santa: "Hô hô hô! Thư của ông đây rồi!", mai: "Thư cho mình à? Cảm ơn bạn nhé!", bear: "Có người nhớ tới mình kìa!", bell: "Keng! Một chiếc chuông", calf: "Bé con đi theo bạn rồi" },
    chat: { nam: "Bánh mì nóng đây!", na: "Đỏ, vàng, xanh…", ba: "Trời đẹp ghê!", mai: "La la la…", aila: "Ngủ ngoan nhé.", bear: "Cá ơi, cá à…", owl: "Hú hú!", fox: "Nhìn trời kìa!" }, ouch: ["Ối!", "Hihi!", "Trúng rồi!"],
    host: { sled: "Gió lên rồi! Đua với mình một vòng nào!", lads: "Suỵt! Mười ba anh em mình đang trốn, đố bạn bắt được!", kubb: "Chít! Vua gỗ phải ngã sau cùng nha!", tug: "Hai, ba, kéo! Phe mình đang thiếu người nè!", pinata: "Bạn ơi! Đập ngôi sao đi, kẹo rơi như mưa luôn!", almond: "Chít chít! Hạt hạnh nhân nằm ở tô nào ta?", ski: "Mang ván vào! Dốc này trơn lắm nha!", dash: "Cạp cạp! Băng trôi kìa, nhảy theo mình!", giver: "Hôm nay mình để dành cho bạn một món quà nè!" },
    favour: "Cần mình giúp gì không?", yes: "Để mình giúp", busy: "Bạn đang giúp người khác. Xong rồi quay lại nhé!", drop: "Thôi việc này", hearts: "trái tim", all: ["Ai cũng thương bạn!", "Hai khu phố thắp pháo hoa, tủ áo có bộ mới"], won: "Nghe nói bạn thắng {{n}} rồi, giỏi quá!", credit: "Giọng nói AI: elevenlabs.io", talk: "Trò chuyện với {{n}}", pick: { bell: "Nhặt chuông", calf: "Dắt tuần lộc con" }, look: "Nón lá", away: "{{n}} m",
  },
  en: {
    who: { nam: ["Mrs Nam", "Banh mi cart"], na: ["Little Na", "Makes star lanterns"], ba: ["Uncle Ba", "Cyclo"], mai: ["Miss Mai", "The choir"], aila: ["Aila", "Reindeer herder"], bear: ["Button Bear", "Minds the ice"], owl: ["Post Owl", "Santa's post office"], fox: ["Ember Fox", "Keeper of the lights"] },
    hi: {
      nam: ["Hot, crispy banh mi! Cold, dear? Come and warm your hands.", "Back again? These just left the oven.", "Here is my kind little helper!"], na: ["Oh, a visitor! Look, I made this star lantern myself!", "Did you come back to play?", "Best friend! My lantern is the brightest here!"],
      ba: ["Want a ride in my cyclo? One slow lap under the lights!", "Hello! What a lively night.", "One day I'll ride you all around!"], mai: ["Hello there. Listen, the church bells are about to ring.", "You are just in time for practice.", "The whole choir keeps talking about you."],
      aila: ["Shh, tread softly. The reindeer are sleeping.", "The snow is gentle tonight. Take a walk.", "Look, the herd knows you now."], bear: ["Oh, hello, little one. Come here for a warm hug!", "You are back! Another hug?", "Such a warm scarf. My nose is happy!"],
      owl: ["Hoo hoo! Santa's post office. Who is your letter for?", "Hoo! The letters are flying on time.", "Hoo hoo! The best postie is here."], fox: ["Look up! One swish of my tail and the sky turns green!", "Clear sky tonight, perfect for the lights.", "You really carried the light away? I love it!"],
    },
    asks: {
      nam: [["What makes banh mi special?", "A thin, crackly crust. “Banh mi” has been in the Oxford dictionary since 2011, dear."], ["Is Christmas fun here?", "Of course! Every house hangs lights, then we all go to see the grottoes."], ["Why are you open so late?", "While people are out, I am open. A warm loaf in cold hands is a lovely thing."]],
      na: [["How do you make a star lantern?", "Split bamboo into two stars, join them so they puff up, glue on coloured film. Done!"], ["Why five points?", "Because five is one whole hand! Grandma says the star shows the way on Christmas night."], ["What do you dream of?", "A lantern as big as a house! The one in the middle is nearly there."]],
      ba: [["How does a cyclo work?", "You sit in front, I pedal behind. So you get the best view of the street."], ["What is the prettiest spot?", "The grotto in that corner. Stand still a moment and smell the straw."], ["Aren't you tired in the cold?", "A few turns and I am warm. One lap cures a sad face too!"]],
      mai: [["What is this church made of?", "Stone. In Ninh Binh stands Phat Diem, a stone cathedral with curved roofs like a village hall."], ["What does the grotto mean?", "It recalls the first Christmas night: a small place, and a warm one."], ["What does the choir sing?", "“Silent Night”. It was born in Austria and now the whole world sings it."]],
      aila: [["What kind of tent is this?", "A lavvu, the tent of the Sámi. Quick to raise, strong in wind, the smoke leaves at the top."], ["Do reindeer eyes change colour?", "They do! Gold in summer, blue in winter, so they can see in the dark."], ["Do female reindeer have antlers?", "Yes, and they keep them all winter. So Santa's team may well be girls!"]],
      bear: [["Is polar bear fur white?", "Each hair is see-through! Light makes it look white. My skin is black."], ["Caught anything yet?", "One boot. Then the other boot. Now I own a pair!"], ["Why do you hug everybody?", "A hug halves the cold and doubles the warmth."]],
      owl: [["Is there a real Santa post office?", "There is! In Rovaniemi, Finland, right on the Arctic Circle. Letters fly in from everywhere."], ["Do you read every letter?", "Only the address. A wish is a private thing."], ["Which letter do you remember most?", "A child wrote: I don't want anything, I just want to know if you are well."]],
      fox: [["What are the northern lights?", "Particles from the Sun meet the air high above and glow. But the Finns tell it better…"], ["How do they tell it?", "They call the lights “fox fires”. A fox runs over the snow and its tail sweeps light into the sky!"], ["Are you cold?", "My tail is my blanket. One curl and I sleep well."]],
    },
    help: {
      nam: ["Would you take this loaf to Uncle Ba, dear? It is still hot!", "Take the banh mi to Uncle Ba", "Oh my, still hot! Thank you, my tummy has stopped grumbling."], na: ["My lantern went out. Could you ask Ember Fox for a little light?", "Light Little Na's lantern with the aurora", "Wow, it glows like the aurora! You are the best!"], mai: ["Three bells got lost in the big square. Could you find them for me?", "Find three bells in the big square", "All three! Listen, the bells are saying thank you."],
      owl: ["So much snow, and my wings are tired. Could you deliver three letters?", "Letters for Santa, Miss Mai and Button Bear", "Hoo hoo! Three letters, three smiles. Well done!"], bear: ["My nose is so cold. Could you ask Aila to lend me a scarf?", "Borrow a scarf from Aila for Button Bear", "So warm! Come here, you get my biggest hug."], aila: ["My little calf wandered off to the Vietnamese hamlet. Could you bring it home?", "Bring the calf home from the hamlet to Aila", "Home again! Look, it likes you. It keeps nuzzling your hand."],
    },
    mid: { fox: "One swish of my tail… and it is lit!", aila: "Here, I knitted it at the start of winter.", santa: "Ho ho ho! A letter for me!", mai: "For me? Thank you!", bear: "Somebody thought of me!", bell: "Ding! One bell", calf: "The calf follows you" },
    chat: { nam: "Hot banh mi!", na: "Red, gold, green…", ba: "Lovely night!", mai: "La la la…", aila: "Sleep well.", bear: "Here, fishy…", owl: "Hoo hoo!", fox: "Look at the sky!" }, ouch: ["Oof!", "Hee hee!", "Got me!"],
    host: { sled: "The wind is up! Race me for a lap!", lads: "Shh! My thirteen brothers are hiding. Bet you can't catch them!", kubb: "Squeak! The wooden king must fall last!", tug: "Two, three, pull! Our side needs you!", pinata: "Hey, friend! Hit the star and it rains sweets!", almond: "Squeak squeak! Which bowl hides the almond?", ski: "Skis on! This slope is slippery!", dash: "Quack quack! Drifting ice, jump after me!", giver: "I saved a present for you today!" },
    favour: "Can I help with something?", yes: "I'll help", busy: "You are helping someone else. Come back when that is done!", drop: "Leave this one", hearts: "hearts", all: ["Everybody loves you!", "Fireworks over both quarters, and a new outfit in the wardrobe"], won: "I heard you won at {{n}}. Well done!", credit: "AI voices: elevenlabs.io", talk: "Talk to {{n}}", pick: { bell: "Pick up the bell", calf: "Lead the calf" }, look: "Palm-leaf hat", away: "{{n}} m",
  },
  zh: {
    who: { nam: ["阿南婆婆", "越南面包车"], na: ["小娜", "做星星灯"], ba: ["三叔", "三轮车"], mai: ["梅姐姐", "合唱团"], aila: ["艾拉", "驯鹿牧人"], bear: ["布布熊", "看守冰湖"], owl: ["信使猫头鹰", "圣诞邮局"], fox: ["火尾狐", "守护极光"] },
    hi: {
      nam: ["热乎乎的面包来啦！冷不冷？快过来暖暖手。", "又来啦？面包刚出炉。", "我的小帮手来了！"], na: ["啊，有客人！你看，这盏星星灯是我自己做的！", "你又来找我玩吗？", "好朋友！我的灯是全村最亮的！"],
      ba: ["坐三轮车吗？慢慢转一圈，看看彩灯！", "你好，今晚真热闹。", "改天我载你逛遍全村！"], mai: ["你好。听，教堂的钟声就要响了。", "你来得正好，我们要练歌了。", "合唱团一直念着你呢。"],
      aila: ["嘘，轻一点。驯鹿们在睡觉。", "今晚的雪很柔软，去走走吧。", "看，鹿群认得你了。"], bear: ["哦，你好呀，小朋友。来，抱一个，暖暖的！", "你又来啦，再抱一个？", "围巾好暖，我的鼻子不冷了！"],
      owl: ["呼呼！这里是圣诞邮局。你要给谁写信？", "呼！信都按时飞着呢。", "呼呼！最棒的邮递员来了。"], fox: ["抬头看！我的尾巴一扫，天空就变绿了！", "今晚天晴，最适合看极光。", "你真的把光带走了？太好了！"],
    },
    asks: {
      nam: [["越南面包有什么特别？", "皮薄又脆。“banh mi”从 2011 年起就收进牛津词典了。"], ["这里的圣诞节热闹吗？", "当然！家家挂灯，大家一起去看马槽。"], ["您怎么卖到这么晚？", "只要还有人在外面，我就开着。冷天手里有个热面包，多好。"]],
      na: [["星星灯怎么做？", "把竹子削成两颗星，合起来撑鼓，再贴上彩色玻璃纸。好啦！"], ["为什么是五个角？", "因为一只手正好数到五！奶奶说，圣诞夜星星会带路。"], ["你有什么梦想？", "做一盏像房子一样大的灯！中间那盏已经差不多了。"]],
      ba: [["三轮车怎么坐？", "客人坐前面，我在后面踩，所以你看到的街景最完整。"], ["哪里最漂亮？", "那边的马槽。静静站一会儿，能闻到稻草香。"], ["天冷不累吗？", "踩一会儿就暖了。难过的人坐一圈也会笑！"]],
      mai: [["教堂是用什么建的？", "石头。越南宁平有发艳石头教堂，屋檐弯弯的，像村里的亭子。"], ["马槽有什么意义？", "让我们想起第一个圣诞夜：地方很小，却很温暖。"], ["合唱团唱什么？", "《平安夜》。它诞生在奥地利，如今全世界都在唱。"]],
      aila: [["这是什么帐篷？", "拉沃，萨米人的帐篷。搭得快，抗风，烟从顶上出去。"], ["驯鹿的眼睛会变色吗？", "会！夏天金色，冬天蓝色，在黑暗里看得更清楚。"], ["母驯鹿有角吗？", "有，而且整个冬天都留着。所以圣诞老人的鹿队也许多是姑娘！"]],
      bear: [["北极熊的毛是白的吗？", "每根毛其实是透明的！光让它看起来是白的。我的皮肤是黑的。"], ["钓到什么了吗？", "一只靴子，又一只靴子。现在我有一双了！"], ["你为什么爱抱人？", "一个拥抱，寒冷减半，温暖加倍。"]],
      owl: [["真有圣诞邮局吗？", "有！在芬兰罗瓦涅米，就在北极圈上。世界各地的信都飞到那里。"], ["你会读所有的信吗？", "我只看地址。愿望是每个人的秘密。"], ["哪封信你记得最清楚？", "有个孩子写道：我什么都不要，只想问您身体好不好。"]],
      fox: [["极光是什么？", "太阳来的粒子碰到高空的空气，就发光了。不过芬兰人讲得更好听……"], ["他们怎么讲？", "他们叫它“狐火”。一只狐狸跑过雪地，尾巴把光扫上了天！"], ["你冷吗？", "尾巴就是我的被子，卷一圈就睡得香。"]],
    },
    help: {
      nam: ["帮婆婆把这个面包送给三叔好吗？还热着呢！", "把面包送给三叔", "哎呀，还是热的！谢谢你，我的肚子不叫了。"], na: ["我的灯灭了。你能帮我向火尾狐借一点光吗？", "用极光点亮小娜的灯", "哇，像极光一样亮！我最喜欢你了！"], mai: ["三个铃铛丢在大广场上了，能帮我找找吗？", "在大广场找到三个铃铛", "三个都齐了！听，铃声在谢谢你。"],
      owl: ["雪太大，我的翅膀累了。能帮我送三封信吗？", "把信送给圣诞老人、梅姐姐和布布熊", "呼呼！三封信，三个笑容。你真棒！"], bear: ["我的鼻子好冷。能帮我向艾拉借条围巾吗？", "向艾拉借围巾给布布熊", "好暖和！来，给你一个大大的拥抱。"], aila: ["小驯鹿跑到越南小村去了，能帮我带它回来吗？", "把小驯鹿从越南小村带回给艾拉", "回来了！它很喜欢你，一直蹭你的手呢。"],
    },
    mid: { fox: "尾巴一扫……亮啦！", aila: "给，这是我初冬织的。", santa: "嚯嚯嚯！我的信来啦！", mai: "给我的吗？谢谢你！", bear: "有人想着我呢！", bell: "叮！一个铃铛", calf: "小驯鹿跟着你了" },
    chat: { nam: "热面包来啦！", na: "红、黄、绿……", ba: "天气真好！", mai: "啦啦啦……", aila: "好好睡吧。", bear: "小鱼，快来……", owl: "呼呼！", fox: "看天上！" }, ouch: ["哎呀！", "嘻嘻！", "打中啦！"],
    host: { sled: "起风啦！和我比一圈吧！", lads: "嘘！我的十三个兄弟躲起来了，你抓得到吗？", kubb: "吱！木头国王要最后倒哦！", tug: "二，三，拉！我们队还缺人呢！", pinata: "朋友！打那颗星星，糖果会像下雨一样！", almond: "吱吱！杏仁藏在哪个碗里呢？", ski: "穿上滑雪板！这个坡很滑哦！", dash: "嘎嘎！浮冰来了，跟着我跳！", giver: "今天我给你留了一份礼物！" },
    favour: "需要我帮忙吗？", yes: "我来帮忙", busy: "你正在帮别人，忙完再来吧！", drop: "先不做了", hearts: "颗爱心", all: ["大家都喜欢你！", "两个街区为你放烟花，衣柜里多了一套新衣"], won: "听说你赢了{{n}}，真厉害！", credit: "AI 语音：elevenlabs.io", talk: "和{{n}}聊聊", pick: { bell: "捡起铃铛", calf: "牵小驯鹿" }, look: "越南斗笠", away: "{{n}} 米",
  },
};
joinTales(FOLK);
export const folkText = (lang) => FOLK[lang] || FOLK.en;
export const LAND_NAMES = { vi: { stable: "Chuồng tuần lộc", workshop: "Xưởng đồ chơi", viet: "Xóm Việt", pole: "Cực Bắc", bread: "Bánh mì Bà Năm", post: "Bưu điện Noel", year: "Mừng Chúa Giáng Sinh" }, en: { stable: "Reindeer stable", workshop: "Toy workshop", viet: "Vietnam Hamlet", pole: "Far North", bread: "Banh mi", post: "Santa's Post", year: "Merry Christmas" }, zh: { stable: "驯鹿棚", workshop: "玩具工坊", viet: "越南小村", pole: "极北之地", bread: "越南面包", post: "圣诞邮局", year: "圣诞快乐" } };
