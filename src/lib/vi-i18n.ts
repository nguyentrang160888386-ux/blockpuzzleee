/**
 * Complete Vietnamese (vi) translations for OuchBlocks Classic, Utopia,
 * Friendly, host dialogs/overlays, and the main web interface (VI | EN switcher),
 * while leaving all other languages untouched and preserving proper nouns / untranslatable terms.
 */

export const CLASSIC_VI_MESSAGES: Record<string, string> = {
  'game.title': 'Xếp Khối',
  'settings.effects': 'Hiệu ứng hình ảnh',
  'settings.classic': 'Cổ điển',
  'settings.current': 'Mới',
  'settings.language': 'Ngôn ngữ',
  'settings.auto': 'Ngôn ngữ trình duyệt',
  level: 'Màn {level}',
  start: 'Bắt đầu',
  continueLevel: 'Chơi tiếp màn {level}',
  pause: 'Tạm dừng',
  resume: 'Tiếp tục',
  restart: 'Chơi lại màn này',
  replay: 'Chọn lại màn chơi',
  pianoCredit: 'Mẫu âm piano: Salamander Grand Piano V3 (Alexander Holm, CC BY 3.0)',
  restartPrompt: 'Chơi lại màn này?',
  startOver: 'Chơi lại từ đầu',
  levelClear: 'Hoàn thành màn chơi',
  nextLevel: 'Màn tiếp theo',
  back: 'Quay lại',
  reload: 'Tải lại màn hình',
  undo: 'Hoàn tác nước đi cuối',
  sound: 'Âm thanh',
  mute: 'Tắt tiếng',
  unmute: 'Bật tiếng',
  arcade: 'Hyeomgyu Arcade',
  hint: 'Gợi ý',
  cut: 'Cắt bằng kéo',
  cutsLeft: 'Còn {count} lượt',
  cutLabel: 'Cắt bằng kéo, còn {count} lượt',
  saveUnconfirmed: 'Màn {level} · Chưa xác nhận lưu trên thiết bị này.',
  no3d: 'Thiết bị này không thể hiển thị cảnh 3D.',
  'hint.fillFirst': 'Hãy lấp đầy bàn cờ trước, không để trống ô nào.',
  'hint.adjust': 'Thử dịch chuyển khối một chút.',
  'hint.dragToBin': 'Kéo các khối thừa bỏ vào thùng rác.',
  'hint.move': 'Chạm vào ô để di chuyển khối, hoặc chạm ra ngoài bàn cờ để bỏ khối ra.',
  'hint.place': 'Chạm vào ô để đặt khối.',
  'hint.noFit': 'Khối không vừa vị trí này.',
  'hint.occupied': 'Vị trí cũ đã có khối khác.',
  'hint.undoMove': 'Đã đưa khối về vị trí trước.',
  'hint.undoPlace': 'Đã nhấc khối ra khỏi bàn cờ.',
  'hint.alreadyCut': 'Khối đã cắt không thể cắt lại.',
  'hint.chooseCut': 'Chọn một khối để cắt.',
  'hint.cutAcross': 'Vẽ một đường thẳng đi xuyên qua toàn bộ khối.',
  'hint.cutIntro': 'Dùng kéo cắt khối cho vừa chỗ trống.',
  'hint.discard': 'Ném các khối thừa vào thùng rác.',
  'hint.aim': 'Vẽ đường tại vị trí muốn cắt. Không thể hoàn tác sau khi cắt.',
  'hint.guideCut': 'Chạm vào kéo và cắt theo đường nét đứt.',
  'hint.guidePlace': 'Đặt khối đang phát sáng vào đúng khung nét đứt.',
  'hint.guideRemove': 'Tạm nhấc khối đang phát sáng ra khỏi bàn cờ.',
  'hint.fill': 'Kéo các khối để lấp đầy bàn cờ, không để trống ô nào.',
  'hint.stuck': 'Không thể lấp đầy bàn cờ. Hãy bấm Chơi lại.',
  'hint.unknown': 'Chưa có gợi ý cho bố cục này.',
  'hint.noCuts': 'Hết lượt cắt cho màn này.',
  'bin.name': 'Thùng rác',
  binShort: 'Thùng {level}',
  binLevel: 'Thùng rác · Màn {level}',
  'rescue.title': 'Lấp đầy bàn cờ không để hở ô nào.',
  'rescue.ask': 'Lấp đầy bàn cờ bằng càng nhiều khối càng tốt.',
  'rescue.saved': 'Số khối đã dùng',
  'rescue.more': 'Bàn đã đầy. Bạn cần thêm {n} khối.',
  'rescue.fullStuck': 'Bàn đã đầy. Bạn cần thêm {n} khối. Bấm Chơi lại.',
  'rescue.stuck': 'Không thể đạt mục tiêu từ đây. Hãy bấm Chơi lại.',
  'rescue.samePiece': 'Các mảnh từ cùng một khối chỉ tính là một.',
  'rescue.broken': 'Không thể đặt lên ô bị vỡ.',
  'bin.enter': 'Vào thùng rác',
  'bin.up': 'Lên lại bên trên',
  'bin.down': 'Vào thùng rác',
  'rescue.sameFull': 'Các mảnh cùng một khối tính là một. Cần thêm {n} khối.',
  'rescue.sameStuck': 'Các mảnh cùng một khối tính là một. Cần thêm {n} khối. Bấm Chơi lại.',
  'bin.skip': 'Bỏ qua',
  // Row hint / wand / rescue compact labels (matches Classic's post-init overlay keys)
  'row.hint.fill': 'Lấp đầy bàn cờ',
  'row.hint.move': 'Chạm để di chuyển',
  'row.hint.place': 'Chạm để đặt',
  'row.hint.fillFirst': 'Lấp bàn cờ trước',
  'row.hint.discard': 'Bỏ khối thừa',
  'row.hint.adjust': 'Dịch một chút',
  'row.hint.noFit': 'Không vừa chỗ này',
  'row.hint.occupied': 'Đã có khối khác',
  'row.hint.undoMove': 'Đã hoàn tác',
  'row.hint.undoPlace': 'Đã bỏ khối ra',
  'row.hint.alreadyCut': 'Đã cắt rồi',
  'row.hint.chooseCut': 'Chọn một khối',
  'row.hint.cutAcross': 'Kéo xuyên qua khối',
  'row.hint.aim': 'Cắt · Không hoàn tác',
  'row.hint.guidePlace': 'Đặt đúng khung',
  'row.hint.guideRemove': 'Nhấc khối phát sáng',
  'row.hint.stuck': 'Chơi lại màn này',
  'row.hint.unknown': 'Chưa có gợi ý',
  'row.hint.noCuts': 'Hết lượt cắt',
  'row.wand.intro': 'Dùng chung lượt cắt',
  'row.wand.guide': 'Kéo theo đường kẻ',
  'row.wand.choose': 'Chọn một khối',
  'row.wand.aim': 'Tách · Không hoàn tác',
  'row.rescue.ask': 'Dùng thêm khối',
  'row.rescue.more': 'Cần thêm {n} khối',
  'row.rescue.fullStuck': 'Thử lại · thiếu {n}',
  'row.rescue.samePiece': 'Tính là một khối',
  'row.rescue.broken': 'Ô đã vỡ',
  'row.hint.dragToBin': 'Bỏ khối thừa',
  'row.rescue.title': 'Lấp đầy bàn cờ',
  'row.rescue.sameFull': 'Cần thêm {n} khối',
  'row.rescue.sameStuck': 'Thử lại · thiếu {n}',
  'row.rescue.stuck': 'Chơi lại màn này',
  // Friendly / magic wand labels
  'wand.friendly': 'Thân thiện',
  wandLabel: 'Tách bằng đũa phép, còn {count} lượt',
  'wand.intro': 'Hai công cụ dùng chung số lượt cắt.',
  'wand.guide': 'Chọn một công cụ và kéo theo đường nét đứt.',
  'wand.choose': 'Chọn một khối để tách nhẹ nhàng.',
  'wand.aim': 'Kéo qua khối để tách nhẹ nhàng. Không thể hoàn tác.',
};

export const UTOPIA_VI_MESSAGES: Record<string, string> = {
  'game.title': 'Xếp Khối',
  'settings.language': 'Ngôn ngữ',
  'settings.auto': 'Ngôn ngữ trình duyệt',
  level: 'Màn {level}',
  start: 'Bắt đầu',
  continueLevel: 'Chơi tiếp màn {level}',
  pause: 'Tạm dừng',
  resume: 'Tiếp tục',
  restart: 'Chơi lại màn này',
  replay: 'Chọn lại màn chơi',
  pianoCredit: 'Mẫu âm piano: Salamander Grand Piano V3 (Alexander Holm, CC BY 3.0)',
  restartPrompt: 'Chơi lại màn này?',
  startOver: 'Chơi lại từ đầu',
  levelClear: 'Hoàn thành màn chơi',
  nextLevel: 'Màn tiếp theo',
  back: 'Quay lại',
  reload: 'Tải lại màn hình',
  undo: 'Hoàn tác nước đi cuối',
  sound: 'Âm thanh',
  mute: 'Tắt tiếng',
  unmute: 'Bật tiếng',
  arcade: 'Hyeomgyu Arcade',
  hint: 'Gợi ý',
  cut: 'Cắt bằng kéo',
  cutsLeft: 'Còn {count} lượt',
  cutLabel: 'Cắt bằng kéo, còn {count} lượt',
  saveUnconfirmed: 'Màn {level} · Chưa xác nhận lưu trên thiết bị này.',
  no3d: 'Thiết bị này không thể hiển thị cảnh 3D.',
  'hint.fillFirst': 'Hãy lấp đầy bàn cờ trước, không để trống ô nào.',
  'hint.adjust': 'Thử dịch chuyển khối một chút.',
  'hint.dragToBin': 'Kéo các khối thừa bỏ vào thùng rác.',
  'hint.move': 'Chạm vào ô để di chuyển khối, hoặc chạm ra ngoài bàn cờ để bỏ khối ra.',
  'hint.place': 'Chạm vào ô để đặt khối.',
  'hint.noFit': 'Khối không vừa vị trí này.',
  'hint.occupied': 'Vị trí cũ đã có khối khác.',
  'hint.undoMove': 'Đã đưa khối về vị trí trước.',
  'hint.undoPlace': 'Đã nhấc khối ra khỏi bàn cờ.',
  'hint.alreadyCut': 'Khối đã cắt không thể cắt lại.',
  'hint.chooseCut': 'Chọn một khối để cắt.',
  'hint.cutAcross': 'Vẽ một đường thẳng đi xuyên qua toàn bộ khối.',
  'hint.cutIntro': 'Dùng kéo cắt khối cho vừa chỗ trống.',
  'hint.discard': 'Ném các khối thừa vào thùng rác.',
  'hint.aim': 'Vẽ đường tại vị trí muốn cắt. Không thể hoàn tác sau khi cắt.',
  'hint.guideCut': 'Chạm vào kéo và cắt theo đường nét đứt.',
  'hint.guidePlace': 'Đặt khối đang phát sáng vào đúng khung nét đứt.',
  'hint.guideRemove': 'Tạm nhấc khối đang phát sáng ra khỏi bàn cờ.',
  'hint.fill': 'Kéo các khối để lấp đầy bàn cờ, không để trống ô nào.',
  'hint.stuck': 'Không thể lấp đầy bàn cờ. Hãy bấm Chơi lại.',
  'hint.unknown': 'Chưa có gợi ý cho bố cục này.',
  'hint.noCuts': 'Hết lượt cắt cho màn này.',
  'bin.name': 'Thùng rác',
  binLevel: 'Thùng rác · Màn {level}',
  'rescue.title': 'Lấp đầy bàn cờ không để hở ô nào.',
  'rescue.ask': 'Lấp đầy bàn cờ bằng càng nhiều khối càng tốt.',
  'rescue.saved': 'Số khối đã dùng',
  'rescue.more': 'Bàn đã đầy. Bạn cần thêm {n} khối.',
  'rescue.fullStuck': 'Bàn đã đầy. Bạn cần thêm {n} khối. Bấm Chơi lại.',
  'rescue.stuck': 'Không thể đạt mục tiêu từ đây. Hãy bấm Chơi lại.',
  'rescue.samePiece': 'Các mảnh từ cùng một khối chỉ tính là một.',
  'rescue.broken': 'Không thể đặt lên ô bị vỡ.',
  'bin.enter': 'Vào thùng rác',
  'bin.up': 'Lên lại bên trên',
  'bin.down': 'Vào thùng rác',
  'rescue.sameFull': 'Các mảnh cùng một khối tính là một. Cần thêm {n} khối.',
  'rescue.sameStuck': 'Các mảnh cùng một khối tính là một. Cần thêm {n} khối. Bấm Chơi lại.',
  'bin.skip': 'Bỏ qua',
  'world.utopia': 'Utopia',
  'paper.back': 'Về chế độ chính',
  'rv.title': 'Block Puzzle · Utopia',
  'rv.piece': 'Tạo chỗ trống',
  'rv.edge': 'Chạm vào ô viền để cạy ra. Không thể hoàn tác.',
  'rv.join': 'Chạm vào nơi muốn mở rộng.',
  'rv.edgeAgain': 'Chạm lại đúng ô đó để cạy ra.',
  'rv.joinAgain': 'Chạm lại đúng vị trí đó để mở rộng.',
  'rv.move': 'Nhấc khối ra khỏi viền trước.',
  'rv.bin': 'Ai cũng có chỗ của mình!',
  'game.base': 'Block Puzzle',
};

/** All 204 keys for window.obWords (Daily Challenge, Feedback, Rescue & Victory Photo). */
export const OB_WORDS_VI: Record<string, string> = {
  '每日挑战': 'Thử thách mỗi ngày',
  '每日': 'Hằng ngày',
  '练习': 'Luyện tập',
  '救场': 'Cứu hộ',
  '已完成': 'Đã xong',
  '今日 3 关': '3 màn hôm nay',
  '已过 {0} 关': 'Đã qua {0}/3',
  '3 分钟闯 3 关': '3 màn trong 3 phút',
  '第一关完成！': 'Qua màn 1!',
  '第二关完成！': 'Qua màn 2!',
  '三关全过！': 'Qua cả 3 màn!',
  '时间到啦…': 'Hết giờ rồi…',
  '本次救场将结束，首局成绩不变。': 'Lượt cứu hộ này sẽ kết thúc. Thành tích đầu vẫn được giữ.',
  '本次练习不计，已得星星和用时保留。': 'Lượt tập không tính. Sao và thời gian trước vẫn giữ nguyên.',
  '这局不计成绩，下次仍能上榜。': 'Lượt này sẽ không tính. Bạn vẫn có thể lên bảng ở lần sau.',
  '重新挑战三关？': 'Chơi lại cả 3 màn?',
  '退出本次挑战？': 'Thoát lượt chơi này?',
  '从第一关开始': 'Chơi lại từ đầu',
  '确认退出': 'Thoát',
  '继续挑战': 'Chơi tiếp',
  '重新挑战': 'Chơi lại',
  '退出每日挑战': 'Rời thử thách',
  '计时已暂停': 'Đã tạm dừng đồng hồ',
  '热身': 'Khởi động',
  '剪切': 'Cắt khối',
  '难题': 'Màn khó',
  '问题反馈': 'Phản hồi',
  '简体中文': 'Tiếng Việt',
  '第 {0} 关': 'Màn {0}',
  '请先完成人机验证，再试一次。': 'Hãy xác minh và thử lại.',
  '普通模式': 'Chế độ thường',
  '垃圾桶模式': 'Chế độ thùng rác',
  '我的反馈': 'Tin nhắn của tôi',
  '写反馈': 'Tin nhắn mới',
  '告诉我们遇到了什么问题': 'Bạn gặp vấn đề gì?',
  '比如，刚才点了哪里，发生了什么？': 'Bạn đã chạm vào đâu? Điều gì xảy ra sau đó?',
  '发送反馈': 'Gửi phản hồi',
  '发送中…': 'Đang gửi…',
  '预览提交': 'Thử gửi',
  '仅供预览，内容不会发给站长。': 'Chỉ xem trước. Nội dung sẽ không được gửi đi.',
  '反馈已收到，谢谢你！': 'Cảm ơn bạn đã báo cho chúng tôi!',
  '预览成功，未实际发送。': 'Đã thử xong. Không có gì được gửi đi.',
  '在本浏览器的「我的反馈」里查看回复。': 'Kiểm tra mục Tin nhắn của tôi trên trình duyệt này để xem phản hồi.',
  '至少写两个字吧。': 'Vui lòng nhập ít nhất 2 ký tự.',
  '操作太快，请稍后再试。': 'Vui lòng đợi một chút rồi thử lại.',
  '发送未确认，请先查看「我的反馈」。': 'Chưa xác nhận đã gửi. Hãy kiểm tra Tin nhắn của tôi trước.',
  '暂时无法连接，请稍后重试。': 'Không thể kết nối. Hãy thử lại sau.',
  '暂无反馈': 'Chưa có tin nhắn nào',
  '我': 'Bạn',
  '已回复': 'Đã trả lời',
  '关闭': 'Đóng',
  '知道了': 'Đã hiểu',
  '查看今日成绩': 'Kết quả hôm nay',
  '开始每日挑战': 'Chơi thử thách ngày',
  '每日榜': 'Bảng ngày',
  '今日排名': 'Hạng hôm nay',
  '连续挑战': 'Chuỗi ngày',
  '{0} 天': '{0} ngày',
  '上榜用时': 'Thời gian xếp hạng',
  '玩家': 'Người chơi',
  '用时': 'Thời gian',
  '进度': 'Sao',
  '读取失败，请再点每日榜': 'Chạm Bảng ngày để thử lại',
  '今天还没有成绩': 'Hôm nay chưa có điểm nào',
  '正在查看今日榜…': 'Đang tải điểm…',
  '含示例玩家 · 同星比用时，同秒按昵称排': 'Gồm người chơi mẫu · Xếp theo sao, thời gian, rồi tên',
  '未能刷新 · 上次更新': 'Ngoại tuyến · Cập nhật lần cuối',
  '暂时无法刷新 · 请重试': 'Không thể làm mới · Thử lại',
  '{0} 人助力': '{0} người giúp',
  '{0} 位好友助力': '{0} bạn bè giúp',
  '{0} 助力': '{0} lượt giúp',
  '帮了 {0} 人': 'Đã giúp {0}',
  '我的好友助力': 'Lượt cứu hộ của tôi',
  '{0} 的好友助力': 'Cứu hộ · {0}',
  '帮过我的人': 'Đã giúp tôi',
  '收到助力': 'Đã nhận',
  '我帮过的人': 'Tôi đã giúp',
  '帮助好友': 'Đã giúp',
  '好友昵称': 'Bạn bè',
  '救场用时': 'Thời gian cứu hộ',
  '正在查看…': 'Đang tải…',
  '暂时没有记录': 'Chưa có bản ghi nào',
  '查看更多': 'Xem thêm',
  '没能载入，点击重试': 'Chạm để thử lại',
  '好友已自己集齐三星，你的成绩照常结算。': 'Bạn của bạn đã tự lấy đủ 3 sao. Kết quả của bạn vẫn được tính.',
  '今日挑战': 'Thử thách hôm nay',
  '再练一次': 'Luyện lại',
  '再比一次': 'Đấu lại',
  '通关或时间到才计成绩 · 查看规则': 'Qua màn hoặc hết giờ mới tính hạng · Luật chơi',
  '练习可补星 · 查看规则': 'Luyện tập để kiếm thêm sao · Luật chơi',
  '查看规则': 'Xem luật chơi',
  '三分钟挑战': 'Cách chơi',
  '三关共用 3 分钟。点暂停可停表。可以撤销，不能用提示或单独重玩一关。': 'Vượt 3 màn trong 3 phút. Chạm Tạm dừng để dừng đồng hồ. Có thể hoàn tác, nhưng không có gợi ý hay chơi lại riêng từng màn.',
  '第一次动手就点亮火苗。失败或放弃都保留，每天只点亮一次。': 'Nước đi đầu tiên sẽ thắp sáng ngọn lửa hôm nay, kể cả khi thua hoặc thoát.',
  '首次通关或时间到才上榜，用时就此锁定。提前退出或重开不占机会。练习取最高星数，好友救场可补满。先比星数，再比用时，同秒按昵称排。': 'Lần qua hết hoặc hết giờ đầu tiên sẽ chốt thời gian của bạn. Thoát hoặc chơi lại trước đó thì vẫn thử lại được. Lấy số sao cao nhất khi hoàn thành. Bạn bè có thể giúp lấy đủ 3 sao. Xếp hạng theo sao, thời gian, rồi tên.',
  '今天已点亮，明天继续第 {0} 天': 'Hôm nay đã thắp sáng! Quay lại vào ngày thứ {0}.',
  '今日首次操作即可点亮火苗': 'Đi một nước để thắp sáng ngọn lửa hôm nay.',
  '挑战就算一天，失败也保留。错过一天重新累计。每天 UTC 00:00 更新。': 'Mỗi ngày bạn chơi đều được tính, kể cả khi thua. Bỏ lỡ một ngày sẽ tính lại chuỗi. Màn mới lúc 00:00 giờ VN (GMT+7).',
  '开始挑战': 'Bắt đầu thử thách',
  '成绩确认中…': 'Đang đồng bộ điểm…',
  '本局未结算 · 仍可挑战': 'Chưa có điểm · Thử lại',
  '等待结算': 'Đang chờ kết quả',
  '今日已升至 {0} 星 · 上榜用时 {1}': 'Đạt {0}/3 sao · Thời gian xếp hạng {1}',
  '保留 {0} 星 · 上榜用时 {1}': 'Tốt nhất {0}/3 sao · Thời gian xếp hạng {1}',
  '今日已满星 · 查看规则': 'Đã đủ 3 sao · Luật chơi',
  '今天的用时已锁定，练习还能补星。': 'Thời gian đã được chốt. Luyện tập vẫn có thể kiếm thêm sao.',
  '快来救救我！': 'Cứu mình với!',
  '敢不敢来比一局？': 'Dám đấu một ván không?',
  '{0} 通过了 {1} 关，等你救场': '{0} đã qua {1}/3 và đang cần bạn!',
  '{0} 卡在了第一关，等你救场': '{0} đang kẹt ở màn 1.',
  '{0} 的三关用时': 'Thời gian cần vượt · {0}',
  '闯过三关，帮好友补齐星星！': 'Vượt cả 3 màn để giúp bạn mình lấy đủ sao còn thiếu!',
  '你过三关，咱俩都能拿满星！': 'Vượt cả 3 màn và cả hai chúng ta đều có đủ sao!',
  '能比 {0} 快一秒吗？': 'Bạn có nhanh hơn {0} một giây không?',
  '3 分钟 · 无提示': '3 phút · Không gợi ý',
  '可补星，用时不变': 'Kiếm thêm sao, giữ nguyên thời gian',
  '本局计入你的每日榜': 'Được tính cho bảng hôm nay',
  '帮好友救场': 'Giúp bạn bè',
  '接受挑战': 'Nhận thử thách',
  '玩普通模式': 'Chơi chế độ thường',
  '时间到 · 通过 {0} / 3 关': 'Hết giờ · Qua {0}/3 màn',
  '再帮一次': 'Thử giúp lại',
  '为自己求助': 'Nhờ trợ giúp',
  '这次没能救到好友': 'Suýt thì được!',
  '再帮 {0} 试一次，你也可以补星。': 'Thử giúp {0} lại nhé. Bạn cũng có thể kiếm sao.',
  '就差一颗星了…': 'Thiếu đúng 1 sao nữa…',
  '第二关好难呀…': 'Màn 2 khó quá…',
  '第一关就卡住了…': 'Kẹt ngay màn 1 rồi…',
  '好友闯过三关，就能帮你补齐星星。': 'Một người bạn vượt hết 3 màn sẽ giúp bạn lấy đủ sao.',
  '挑战完成！': 'Hoàn thành thử thách!',
  '练习完成！': 'Hoàn thành luyện tập!',
  '练习用时': 'Thời gian tập',
  '三关总用时': 'Tổng thời gian',
  '谁能比你快一秒？': 'Ai có thể nhanh hơn bạn 1 giây?',
  '与 {0} 打平！': 'Hòa với {0}!',
  '比 {0} 快 {1} 秒！': 'Bạn nhanh hơn {0} {1} giây!',
  '只差 {0} 秒就追平 {1}': 'Chậm hơn {1} {0} giây',
  '你帮 {0} 完成了挑战！': 'Bạn đã cứu {0}!',
  '{0} 成功救场 {1}': '{0} đã cứu {1}',
  '已计入个人成绩': 'Đã ghi nhận điểm',
  '一起过关啦！': 'Cùng nhau vượt qua rồi!',
  '三颗星集齐啦！': 'Đủ 3 sao rồi!',
  '救场成功！': 'Cứu hộ thành công!',
  '我也来挑战': 'Đến lượt tôi',
  '邀请已失效': 'Lời mời đã hết hạn',
  '这是你的邀请': 'Đây là lời mời của bạn',
  '好友已经获救': 'Bạn của bạn đã được cứu',
  '救场成绩待同步': 'Đang chờ đồng bộ cứu hộ',
  '已保存在本机，重新联网后自动重试。': 'Đã lưu trên máy. Sẽ tự thử lại khi có mạng.',
  '准备棋盘中…': 'Đang chuẩn bị bàn cờ…',
  '确认救场结果…': 'Đang kiểm tra kết quả cứu hộ…',
  '暂时连不上每日挑战': 'Thử thách ngày đang ngoại tuyến',
  '请稍后重试，普通游戏可以继续玩。': 'Thử lại sau hoặc chơi chế độ thường.',
  '再试一次': 'Thử lại',
  '正在开局…': 'Đang bắt đầu…',
  '先回到棋盘': 'Quay lại bàn cờ',
  '网络较慢，正在连接…': 'Mạng chậm. Đang kết nối…',
  '正在更新今日成绩…': 'Đang cập nhật kết quả hôm nay…',
  '成绩未更新，点此重试': 'Chưa cập nhật kết quả. Chạm để thử lại',
  '请先结束当前操作再进入挑战。': 'Hãy hoàn tất nước đi hiện tại trước.',
  '今日进度已更新': 'Đã cập nhật tiến trình',
  '请重新打开今日挑战。': 'Hãy mở lại thử thách hôm nay.',
  '喊好友来救场': 'Nhờ trợ giúp',
  '挑战我的首局': 'Phá kỷ lục của tôi',
  '挑战好友': 'Thách đấu bạn bè',
  '晒晒我们的胜利': 'Chia sẻ chiến thắng chung',
  '晒通关照': 'Chia sẻ ảnh',
  '复制链接': 'Sao chép liên kết',
  '复制挑战链接': 'Sao chép liên kết thách đấu',
  '复制战报链接': 'Sao chép liên kết kết quả',
  '第一关就把我难哭了 🥺 大佬，来带我过三关好不好？': 'Màn 1 đã làm khó mình rồi 🥺 Vượt cả 3 màn giúp mình với nhé?',
  '我卡在第二关出不来了 🥺 你闯过三关，咱俩就都满星了！': 'Kẹt ở màn 2 rồi 🥺 Vượt cả 3 màn để cả hai cùng đủ sao nhé!',
  '就差最后一颗星了，捞我一把好不好？🥺 你过三关，咱俩都满星！': 'Thiếu đúng 1 sao nữa 🥺 Cứu mình nhé? Vượt cả 3 màn cho cả hai luôn!',
  '三关只用了 {0} 😎 换你了，快我一秒算你赢！': 'Qua 3 màn chỉ mất {0} 😎 Tới lượt bạn đó. Nhanh hơn mình 1 giây coi như thắng!',
  '求助链接已复制': 'Đã sao chép liên kết cầu cứu',
  '挑战链接已复制': 'Đã sao chép liên kết thách đấu',
  '战报链接已复制': 'Đã sao chép liên kết kết quả',
  '请长按或按 Ctrl+C 复制链接': 'Nhấn giữ hoặc dùng Ctrl+C để sao chép',
  '分享链接': 'Chia sẻ liên kết',
  '喊好友救场': 'Mời người cứu hộ',
  '复制邀请链接': 'Sao chép liên kết mời',
  '我们的通关照': 'Ảnh chiến thắng của chúng ta',
  '我的通关照': 'Ảnh chiến thắng của tôi',
  '保存图片': 'Lưu ảnh',
  '继续分享': 'Chia sẻ',
  '图片已复制，去聊天窗口粘贴吧！': 'Đã sao chép ảnh. Dán vào khung chat nhé!',
  '当前浏览器不能直接发图，请保存后从相册分享。': 'Hãy lưu ảnh rồi chia sẻ từ thư viện ảnh của bạn.',
  '好友救场二维码': 'Mã QR cứu hộ',
  '好友挑战二维码': 'Mã QR thách đấu',
  '练习三关全过！': 'Hoàn thành luyện tập!',
  '{0} 位好友': '{0} bạn bè',
  '好友助力': 'Cùng bạn bè',
  '救场成功': 'Cứu hộ',
  '练习通关': 'Luyện tập',
  '有你们，真好！': 'Cảm ơn cả nhóm nhé!',
  '有你，真好！': 'Người hùng của tôi!',
  '今天的星星，分你一半！': 'Chia cho bạn một nửa số sao của tôi nè!',
  '被大家捞起来啦，星星一颗没少！': 'Cả đội đã cứu đủ cả 3 sao!',
  '多亏你来捞我，三颗星凑齐啦！': 'Đủ 3 sao rồi, cảm ơn bạn nhiều!',
  '又练了一把，星星全到家！': 'Luyện tập có kết quả rồi. Đủ 3 sao!',
  '今日份的三颗星，打包带走啦！': 'Mang trọn cả 3 sao về nhà!',
  '图片未生成，点击重试': 'Chạm để tạo lại ảnh',
  '暂时无法生成图片': 'Chưa thể tạo ảnh',
  '请关闭后再试一次。': 'Hãy đóng và thử lại.',
};

/** Vietnamese translations for #obSyncBar Cloud Save bar & modal in host script COPY map. */
export const SYNC_BAR_VI_COPY: Record<string, string> = {
  barGuest: 'Chơi tiếp trên mọi thiết bị',
  barSignIn: 'Đăng nhập',
  barSyncing: 'Đang đồng bộ tiến trình…',
  barPending: 'Đã đăng nhập · Lv.{0} · Đang chờ đồng bộ',
  barSynced: 'Đã đồng bộ · Lv.{0}',
  barAccount: 'Tài khoản',
  close: 'Đóng',
  mergeTitle: 'Gộp tiến trình chơi?',
  mergeSub: 'Bạn đang có tiến trình trên máy này và trên đám mây. Sẽ giữ màn cao nhất ở mỗi chế độ.',
  mergeCancel: 'Để sau',
  mergeAccept: 'Gộp tiến trình',
  merging: 'Đang gộp…',
  back: 'Quay lại',
  welcomeTitle: 'Lưu đám mây',
  welcomeSub: 'Đăng nhập để lưu màn cao nhất ở mỗi chế độ và chơi tiếp trên thiết bị khác.',
  googleBtn: 'Đăng nhập bằng Google',
  or: 'HOẶC',
  emailEntry: 'Tiếp tục bằng Email',
  emailTitle: 'Tiếp tục bằng Email',
  emailSub: 'Nhập email của bạn để nhận mã đăng nhập 6 chữ số.',
  emailPlaceholder: 'name@example.com',
  sendCode: 'Gửi mã 6 chữ số',
  sending: 'Đang gửi…',
  haveCode: 'Đã có mã 6 chữ số?',
  codeTitle: 'Nhập mã xác minh',
  codeSub: 'Chúng tôi đã gửi mã 6 chữ số tới {0}',
  codePlaceholder: '000000',
  verifyBtn: 'Xác minh & Đăng nhập',
  verifying: 'Đang xác minh…',
  changeEmail: 'Đổi email',
  resend: 'Gửi lại mã',
  resendWait: 'Gửi lại sau {0} giây',
  sameMethodTip: 'Mẹo: Dùng cùng một phương thức đăng nhập trên mỗi thiết bị.',
  accTitle: 'Đồng bộ đám mây đang bật',
  accSub: 'Màn cao nhất ở mỗi chế độ sẽ tự động gộp.',
  tagGoogle: 'Google',
  tagEmail: 'Email',
  levelsLine: 'Cổ điển Lv.{0} · Utopia Lv.{1} · Thùng rác Lv.{2}',
  errMailBusy: 'Mã email tạm thời không khả dụng. Hãy chơi với tư cách khách hoặc thử lại sau.',
  signOut: 'Đăng xuất',
  keepLocal: 'Tiến trình vẫn được giữ trên thiết bị này khi bạn đăng xuất.',
  resumeTitle: 'Lưu tiến trình của thiết bị này?',
  resumeSub: 'Thao tác này sẽ lưu tiến trình vào tài khoản và giữ màn cao nhất ở mỗi chế độ.',
  resumeAccept: 'Lưu tiến trình',
  signingOut: 'Đang đăng xuất…',
  deleteCloud: 'Xóa dữ liệu đám mây',
  deleteConfirm: 'Chạm lại lần nữa để xóa vĩnh viễn bản lưu đám mây',
  deletingCloud: 'Đang xóa…',
  errTabChanged: 'Tài khoản đã thay đổi ở thẻ khác. Đã hủy thao tác.',
  errEmail: 'Vui lòng nhập địa chỉ email hợp lệ.',
  errCode: 'Nhập mã 6 chữ số từ email của bạn.',
  errExpired: 'Mã đã hết hạn. Chạm Gửi lại để nhận mã mới.',
  errAttempts: 'Nhập sai quá nhiều lần. Vui lòng yêu cầu mã mới.',
  errRate: 'Quá nhiều yêu cầu hôm nay. Vui lòng thử lại sau.',
  errCooldown: 'Vui lòng đợi {0} giây trước khi yêu cầu mã khác.',
  errGoogleOff: 'Đăng nhập Google chưa được bật trên tên miền này.',
  errMailOff: 'Dịch vụ xác minh email đang được cấu hình. Hãy thử đăng nhập Google hoặc thử lại sau.',
  errPreview: 'Tính năng đăng nhập chạy trên bản web trực tuyến.',
  errNetwork: 'Không thể kết nối lúc này. Tiến trình của bạn vẫn an toàn trên trình duyệt này.',
};

/** Synchronous pre-paint language boot snippet injected right after <meta charset="utf-8">. */
export const OB_LANG_BOOT_HTML =
  '<style id="obLangBootStyle">html.ob-i18n-pending body{opacity:0!important}</style>' +
  '<script id="obLangBoot">(function(){try{' +
  'var nav=(Array.isArray(navigator.languages)&&navigator.languages[0])||navigator.language||"";' +
  'var isViNav=/^vi\\b/i.test(nav);' +
  'var mode=localStorage.getItem("ob.lang.mode.v1");' +
  'var l=localStorage.getItem("ob.ui.lang");' +
  'if(l!=="vi"&&l!=="en"){' +
  'var g=localStorage.getItem("bp.language");' +
  'l=g==="vi"?"vi":((g==="en"&&mode==="manual")?"en":(isViNav?"vi":"en"));' +
  '}' +
  'document.documentElement.lang=l;' +
  'if(l==="vi"){' +
  'document.documentElement.classList.add("ob-i18n-pending");' +
  'try{var bl=localStorage.getItem("bp.language");if(!bl||bl==="auto"||(bl==="en"&&mode!=="manual"))localStorage.setItem("bp.language","vi");}catch(_){}' +
  'try{var ul=localStorage.getItem("bp.utopia.language");if(!ul||ul==="auto"||(ul==="en"&&mode!=="manual"))localStorage.setItem("bp.utopia.language","vi");}catch(_){}' +
  'setTimeout(function(){document.documentElement.classList.remove("ob-i18n-pending");},220);' +
  '}' +
  '}catch(_){document.documentElement.classList.remove("ob-i18n-pending");}})();</script>';

/** Compact CSS + inline JS widget injected into main web pages for native VI | EN language switching. */
export const VI_EN_STYLE_BLOCK = `<style id="obLangToggleStyle">
.ob-lang-toggle{display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:999px;background:#fff;border:1.5px solid #bfe3da;box-shadow:0 2px 0 #bfe3da66;margin-left:6px;flex:none;vertical-align:middle}
.ob-lang-toggle button{border:0;background:transparent;color:#214e6b;font:800 12px/1 Fredoka,"Nunito",system-ui,sans-serif;letter-spacing:.02em;padding:5px 9px;border-radius:999px;cursor:pointer;transition:background .15s,color .15s;white-space:nowrap}
.ob-lang-toggle button:hover{background:#eaf8f4}
.ob-lang-toggle button.is-active{background:#ffe066;color:#4f2e08;box-shadow:0 1px 0 #d9aa20}
.ob-lang-toggle button:focus-visible{outline:2px solid #216084;outline-offset:1px}
html[lang="vi"] #cover.ob-bright #play[data-retry]:enabled:after{content:"Thử lại"}
#obInstallWrap{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:6px;padding:5px 6px 5px 10px;border-radius:999px;background:#fff;border:2px solid #96d8c9;box-shadow:0 6px 20px rgba(21,54,74,.2);font:700 13px/1.2 Fredoka,"Nunito",system-ui,sans-serif;color:#1b4661;max-width:calc(100vw - 24px)}
#obInstallChip{border:0;background:#ffe066;color:#4f2e08;font:inherit;padding:7px 12px;border-radius:999px;cursor:pointer;box-shadow:0 2px 0 #d9aa20;white-space:nowrap}
#obInstallChip:hover{filter:brightness(.98)}
#obInstallDismiss{border:0;background:transparent;color:#4a6f85;font:700 16px/1 system-ui,sans-serif;width:28px;height:28px;border-radius:999px;cursor:pointer;display:inline-grid;place-items:center}
#obInstallDismiss:hover{background:#eef8f5}
#obInstallIos{border:2px solid #96d8c9;border-radius:18px;padding:18px 20px;max-width:340px;width:calc(100vw - 32px);background:#fffaf1;color:#1b4661;font:600 14px/1.5 "Nunito",system-ui,sans-serif;box-shadow:0 16px 40px rgba(18,46,66,.28);margin:auto}
#obInstallIos::backdrop{background:rgba(17,41,58,.45)}
#obInstallIos h3{margin:0 0 8px;font:700 17px/1.25 Fredoka,system-ui,sans-serif}
#obInstallIos p{margin:0 0 12px}
#obInstallIos button{border:0;background:#ffe066;color:#4f2e08;font:700 14px/1 Fredoka,system-ui,sans-serif;padding:9px 16px;border-radius:999px;cursor:pointer;box-shadow:0 2px 0 #d9aa20}
@media(max-width:760px){#obInstallWrap{bottom:70px}}
@media(display-mode:standalone),(display-mode:fullscreen){#obInstallWrap,#obInstallIos{display:none!important}}
@media(max-width:520px){.ob-lang-toggle{margin-left:2px;padding:2px}.ob-lang-toggle button{padding:4px 7px;font-size:11px}}
</style>`;

export const VI_EN_BUTTON_HTML = `<div id="obLangToggle" class="ob-lang-toggle" role="group" aria-label="Language"><button type="button" data-ob-lang="vi" aria-pressed="false" title="Tiếng Việt">VI</button><button type="button" data-ob-lang="en" aria-pressed="true" title="English">EN</button></div>`;

/**
 * Full-page translation maps for VI <-> EN on /, /utopia, and /friendly.
 * Proper nouns / untranslatable terms (OuchBlocks, Block Puzzle Torture, Block Puzzle Utopia,
 * Block Puzzle Friendly, Utopia, @aaffffffffff123, TikTok, YouTube, etc.) remain untouched.
 */
const PAGE_EXACT_TEXT_VI: Record<string, string> = {
  // Navigation & mode switcher
  'New': 'Mới',
  'Modes': 'Chế độ',
  'Classic': 'Cổ điển',
  'Friendly': 'Thân thiện',
  'Scissors or wand': 'Kéo hoặc đũa phép',
  'Reshape the board': 'Đổi hình bàn cờ',
  'Magic wand split': 'Tách bằng đũa phép',
  'Use more blocks': 'Dùng nhiều khối hơn',
  'Reshape the tray': 'Đổi hình khay',
  'Bin': 'Thùng rác',
  'Level 20': 'Màn 20',
  'Wand only': 'Chỉ đũa phép',
  'Level 3': 'Màn 3',
  'Guide': 'Hướng dẫn',
  'Cut practice': 'Tập cắt',
  'Leaderboard': 'Xếp hạng',
  // Cover, dock & mode ribbons
  'Play': 'Chơi',
  'Play Utopia Mode': 'Chơi chế độ Utopia',
  'Play Classic': 'Chơi Cổ điển',
  'Utopia Mode': 'Chế độ Utopia',
  'Like': 'Thích',
  'Comments': 'Bình luận',
  'Share': 'Chia sẻ',
  'Fullscreen': 'Toàn màn hình',
  'Retry': 'Thử lại',
  'Loading…': 'Đang tải…',
  'Link copied': 'Đã sao chép liên kết',
  'Game could not load. Check your connection and WebGL.': 'Không thể tải trò chơi. Hãy kiểm tra kết nối mạng và WebGL.',
  'Utopia couldn’t load. Tap to retry.': 'Không thể tải Utopia. Chạm để thử lại.',
  'Utopia unlocks at Level 3. Play Classic first.': 'Utopia mở khóa ở Màn 3. Hãy chơi Cổ điển trước.',
  'Friendly Mode starts at Level 2. Clear Level 1 first.': 'Chế độ Thân thiện bắt đầu từ Màn 2. Hãy qua Màn 1 trước.',
  'To play, update your browser or open this page in a newer browser.': 'Để chơi, hãy cập nhật trình duyệt hoặc mở trang bằng trình duyệt mới hơn.',
  // Cut tip banner
  'Scissors tip': 'Mẹo dùng kéo',
  'Level 2+': 'Từ màn 2+',
  'Tap the scissors and pick a block.': 'Chạm vào kéo và chọn một khối.',
  'Swipe along a grid line from edge to edge.': 'Vuốt dọc theo đường lưới từ cạnh này sang cạnh kia.',
  'Practice the cuts': 'Luyện cắt khối',
  // Rating, cloud sync bar, daily tab & secondary mode links
  'Rate this game': 'Đánh giá trò chơi này',
  'Syncing…': 'Đang đồng bộ…',
  'Continue on any device': 'Chơi tiếp trên mọi thiết bị',
  'Sign in': 'Đăng nhập',
  'Account': 'Tài khoản',
  'Syncing progress…': 'Đang đồng bộ tiến trình…',
  'Daily': 'Hằng ngày',
  'Magic wand guide': 'Hướng dẫn đũa phép',
  // Home walkthrough & steps
  'How do you clear the first tray in four steps?': 'Vượt qua khay đầu tiên chỉ trong 4 bước như thế nào?',
  'Pick a block': 'Chọn một khối',
  'Five blocks land on the table. Start with the purple rectangle.': 'Năm khối xuất hiện trên bàn. Hãy bắt đầu bằng hình chữ nhật màu tím.',
  'Fill the tray': 'Lấp đầy khay',
  'Fit the teal L on the left. The lime L fills the last five squares.': 'Đặt khối chữ L màu xanh ngọc ở bên trái. Khối chữ L màu xanh lá nhạt lấp đầy năm ô cuối cùng.',
  'Toss the extras': 'Bỏ các khối thừa',
  'At 16/16, drag the pink T and orange L into the bin one at a time.': 'Khi đạt 16/16, hãy kéo lần lượt khối chữ T màu hồng và khối chữ L màu cam vào thùng rác.',
  'Share your win': 'Chia sẻ chiến thắng',
  'Tap Share result to save your card, or choose Next level to keep playing.': 'Chạm Chia sẻ kết quả để lưu thẻ của bạn, hoặc chọn Màn tiếp theo để chơi tiếp.',
  'Block Puzzle Torture walkthrough': 'Hướng dẫn giải Block Puzzle Torture',
  'The walkthrough opens in a new tab so you can keep your place.': 'Trang hướng dẫn sẽ mở riêng để bạn không bị mất vị trí đang chơi.',
  'Why do these pieces fit?': 'Vì sao các mảnh này khớp nhau?',
  'Board diagrams for Levels 1, 17, 27 and 30': 'Sơ đồ bàn cờ cho các Màn 1, 17, 27 và 30',
  'More solutions · Levels 26–30 & Bin 6–10': 'Thêm lời giải · Màn 26–30 & Thùng rác 6–10',
  'Block Puzzle Torture Level 26 Solution': 'Lời giải Block Puzzle Torture Màn 26',
  'Block Puzzle Torture Level 27 Solution': 'Lời giải Block Puzzle Torture Màn 27',
  'Block Puzzle Torture Level 28 Solution': 'Lời giải Block Puzzle Torture Màn 28',
  'Block Puzzle Torture Level 29 Solution': 'Lời giải Block Puzzle Torture Màn 29',
  'Block Puzzle Torture Level 30 Solution': 'Lời giải Block Puzzle Torture Màn 30',
  'Block Puzzle Torture Bin Level 6 Solution': 'Lời giải Thùng rác Block Puzzle Torture Màn 6',
  'Block Puzzle Torture Bin Level 7 Solution': 'Lời giải Thùng rác Block Puzzle Torture Màn 7',
  'Block Puzzle Torture Bin Level 8 Solution': 'Lời giải Thùng rác Block Puzzle Torture Màn 8',
  'Block Puzzle Torture Bin Level 9 Solution': 'Lời giải Thùng rác Block Puzzle Torture Màn 9',
  'Block Puzzle Torture Bin Level 10 Solution': 'Lời giải Thùng rác Block Puzzle Torture Màn 10',
  'Top Block Puzzle Torture Solutions (2026)': 'Top lời giải Block Puzzle Torture (2026)',
  'Block Puzzle Friendly – Magic Wand': 'Block Puzzle Friendly – Đũa phép',
  'Block Puzzle Torture Leaderboard · Top 100': 'Bảng xếp hạng Block Puzzle Torture · Top 100',
  // Guide sections on /
  'What makes Block Puzzle Torture different?': 'Điều gì làm Block Puzzle Torture khác biệt?',
  'In Block Puzzle Torture, a piece can fit perfectly and still be the wrong choice. You have more blocks than the wooden tray can hold. Work out which ones belong, fill every square, then drop the extras into the bin.': 'Trong Block Puzzle Torture, một mảnh ghép có thể đặt vừa khít nhưng vẫn là lựa chọn sai. Số khối nhiều hơn sức chứa của khay gỗ. Hãy tìm ra những khối phù hợp, lấp đầy mọi ô vuông rồi thả các khối thừa vào thùng rác.',
  'On the first board, the pink T and the purple rectangle each cover six squares. Only the rectangle leaves room for both L shapes. Later, a single cut can turn a spare block into the exact strip you need. Every cleared board adds a floor to your tower.': 'Ở bàn đầu tiên, khối chữ T màu hồng và hình chữ nhật màu tím đều chiếm sáu ô vuông. Chỉ hình chữ nhật mới chừa đủ chỗ cho cả hai khối chữ L. Về sau, chỉ một nhát cắt có thể biến khối thừa thành đúng thanh mảnh bạn cần. Mỗi màn hoàn thành sẽ thêm một tầng cho tòa tháp của bạn.',
  'How do I solve Level 1?': 'Cách giải Màn 1?',
  'Use three of the five blocks. Start counting from the top left, with letters across and numbers down.': 'Sử dụng ba trong số năm khối. Đếm tọa độ từ góc trên bên trái, chữ cái theo hàng ngang và số theo hàng dọc.',
  'See the full Level 1 solution →': 'Xem lời giải đầy đủ Màn 1 →',
  'Level 1 · 16/16 squares': 'Màn 1 · 16/16 ô vuông',
  'How do the levels change?': 'Các màn chơi thay đổi ra sao?',
  'Level 2 introduces cutting. You get two cuts on Level 13, and the tray reaches 7 × 7 on Level 16.': 'Màn 2 bắt đầu có tính năng cắt khối. Bạn được cắt hai lần từ Màn 13, và khay mở rộng lên 7 × 7 ở Màn 16.',
  'Levels': 'Màn chơi',
  'Tray': 'Khay',
  'Squares': 'Số ô',
  'Cuts': 'Lượt cắt',
  'From Level 19 on, all four tray sizes can appear. You get one cut on a 4 × 4 or 5 × 5 tray and two cuts on a 6 × 6 or 7 × 7 tray.': 'Từ Màn 19 trở đi, cả bốn kích thước khay đều có thể xuất hiện. Bạn có một lượt cắt trên khay 4 × 4 hoặc 5 × 5 và hai lượt cắt trên khay 6 × 6 hoặc 7 × 7.',
  'How do you cut a block?': 'Cách cắt một khối?',
  'Select the scissors, choose a whole block and swipe along a seam from edge to edge. On Level 2, keep the top five orange squares. On Level 3, the left strip of the sky blue block fills the rightmost column.': 'Chọn cây kéo, chạm vào một khối nguyên vẹn và vuốt dọc theo đường rãnh từ cạnh này sang cạnh kia. Ở Màn 2, giữ lại năm ô màu cam phía trên. Ở Màn 3, dải bên trái của khối xanh da trời sẽ lấp kín cột ngoài cùng bên phải.',
  'Block Puzzle Torture cut guide →': 'Hướng dẫn cắt khối Block Puzzle Torture →',
  'Level 3 · Keep the left strip': 'Màn 3 · Giữ dải bên trái',
  'What if I’m one square short?': 'Nếu thiếu một ô thì sao?',
  'Look at the empty square and count how many sides are blocked. If three sides are closed, you need a piece with a tip that can reach in. Move the block beside the gap to create a wider opening. Select it and tap outside the wooden frame, or use Undo to take back your last placement.': 'Hãy nhìn vào ô trống và đếm xem có mấy cạnh bị chặn. Nếu ba phía đã kín, bạn cần một mảnh có phần đầu nhô vào được. Di chuyển khối cạnh khoảng trống để tạo lối mở rộng hơn. Chọn khối đó rồi chạm ra ngoài khung gỗ, hoặc dùng Hoàn tác để thu hồi nước đi vừa rồi.',
  'Hints for tricky levels': 'Mẹo cho các màn khó',
  'Open just the question for your level. Try the first clue on the board before reading the next paragraph. If you want to see every move, each link opens a picture guide in a new tab.': 'Chỉ cần mở câu hỏi đúng với màn bạn đang kẹt. Hãy thử gợi ý đầu tiên trên bàn cờ trước khi đọc đoạn tiếp theo. Nếu muốn xem mọi bước đi, mỗi liên kết sẽ mở hướng dẫn bằng hình ảnh.',
  'Level 2 · Which block fits across the top?': 'Màn 2 · Khối nào đặt vừa hàng trên cùng?',
  'Look at the two long pieces with a square hanging down at one end. Both can cover the top row. Place the lime rectangle in the bottom right corner first. Which end of the top row still has room underneath it?': 'Quan sát hai mảnh dài có một ô nhô xuống ở một đầu. Cả hai đều có thể phủ hàng trên cùng. Hãy đặt hình chữ nhật màu xanh lá nhạt vào góc dưới bên phải trước. Đầu nào của hàng trên vẫn còn chỗ trống bên dưới?',
  'The pink block has its extra square on the left. Once it covers A2, the orange piece needs just one square in row two, at B2. Count the narrow tip as the first row when you cut the orange block.': 'Khối màu hồng có ô nhô nằm bên trái. Khi nó đã che ô A2, mảnh màu cam chỉ cần thêm một ô ở hàng hai tại B2. Hãy tính phần đầu nhọn là hàng đầu tiên khi bạn cắt khối màu cam.',
  'Check the first cut in Level 2': 'Xem nhát cắt đầu tiên ở Màn 2',
  'Level 7 · Why won’t the coral rectangle fit?': 'Màn 7 · Vì sao hình chữ nhật màu san hô không đặt vừa?',
  'On the first 5 × 5 board, reserve the bottom two rows of the first three columns for coral. Picture a small rectangle with corners at A4 and C5. Leave all six squares empty while you place the other pieces.': 'Trên bàn 5 × 5 đầu tiên, hãy chừa sẵn hai hàng cuối của ba cột đầu tiên cho khối san hô. Hãy hình dung một hình chữ nhật nhỏ có các góc tại A4 và C5. Để trống cả sáu ô đó trong lúc đặt các mảnh còn lại.',
  'Check C4. If it’s yellow, lift the yellow block and tap C2. Its lowest tip should land one column farther right, on D4. Now the left part of coral can slide under teal.': 'Kiểm tra ô C4. Nếu là màu vàng, hãy nhấc khối vàng lên và chạm vào C2. Mũi thấp nhất của nó phải nằm lệch sang phải một cột tại D4. Lúc này phần bên trái của khối san hô sẽ trượt lọt dưới khối xanh ngọc.',
  'See the Level 7 placement diagram': 'Xem sơ đồ đặt khối Màn 7',
  'Level 13 · How can I check both cuts?': 'Màn 13 · Kiểm tra cả hai nhát cắt thế nào?',
  'Try a quick count before you place either cut piece. The three largest blocks in this solution cover seven squares each. Add pink and the counter should read 25/36. If it doesn’t, check your four whole pieces first.': 'Hãy đếm nhanh trước khi đặt hai mảnh đã cắt. Ba khối lớn nhất trong lời giải này mỗi khối chiếm bảy ô. Thêm khối hồng thì bộ đếm phải là 25/36. Nếu chưa đúng, hãy kiểm tra bốn khối nguyên trước.',
  'That leaves eleven squares. Keep six from the bottom of yellow and five from the left of coral. Place yellow first. At 31/36, compare the outline of the last gap with the coral piece.': 'Như vậy còn lại mười một ô. Giữ sáu ô phía dưới của khối vàng và năm ô bên trái của khối san hô. Đặt khối vàng trước. Khi đạt 31/36, hãy đối chiếu đường viền chỗ trống cuối với mảnh san hô.',
  'Compare both cuts in Level 13': 'So sánh cả hai nhát cắt ở Màn 13',
  'Level 15 · Where do orange and yellow meet?': 'Màn 15 · Khối cam và khối vàng giao nhau ở đâu?',
  'Trace column D from top to bottom. Orange takes the first three squares and yellow takes the last three. Now look one column to the left. The dividing line steps up there, so C3 belongs to yellow even though D3 is orange.': 'Dò cột D từ trên xuống dưới. Màu cam chiếm ba ô đầu còn màu vàng chiếm ba ô cuối. Giờ nhìn sang trái một cột: ranh giới bước lên một bậc, nên C3 thuộc về màu vàng dù D3 là màu cam.',
  'Try placing the left part of the yellow block at C4 before you add orange. You should see a pocket of exactly four empty squares above it.': 'Thử đặt phần trái của khối vàng tại C4 trước khi thêm khối cam. Bạn sẽ thấy một hốc trống gồm đúng bốn ô phía trên nó.',
  'View the finished Level 15 board': 'Xem bàn cờ hoàn chỉnh Màn 15',
  'Levels 16–20 · Which pieces should I keep?': 'Màn 16–20 · Nên giữ lại những mảnh nào?',
  // FAQ on /
  'Block Puzzle Torture FAQ': 'Câu hỏi thường gặp về Block Puzzle Torture',
  'Is Block Puzzle Torture free to play?': 'Chơi Block Puzzle Torture có miễn phí không?',
  'Yes. Select Play on Block Puzzle to start in your browser. You don’t need an account, an app or a download.': 'Có. Chỉ cần bấm Chơi trên Block Puzzle để bắt đầu ngay trên trình duyệt. Bạn không cần tài khoản, không cần cài ứng dụng hay tải về.',
  'Can I play on my phone?': 'Tôi có thể chơi trên điện thoại không?',
  'Yes. Tap a block, then tap the square where its face should land. This keeps your fingertip out of the way. If you prefer dragging, lift your finger when the outline lines up with the tray.': 'Có. Chạm vào một khối rồi chạm vào ô bạn muốn phần mặt của khối đáp xuống. Cách này giúp ngón tay không che tầm nhìn. Nếu thích kéo thả, hãy nhấc tay khi khung viền khớp với khay.',
  'Can I rotate or flip the blocks?': 'Tôi có thể xoay hoặc lật khối không?',
  'Each shape keeps the orientation it had when it landed. If an L points the wrong way, try the other L or leave that space open until you’ve placed the longer pieces.': 'Mỗi khối giữ nguyên hướng ban đầu của nó. Nếu một khối chữ L xoay sai chiều, hãy thử khối chữ L còn lại hoặc để trống chỗ đó cho đến khi đặt xong các mảnh dài hơn.',
  'Why won’t the bin open when the board looks full?': 'Vì sao thùng rác chưa mở dù bàn cờ trông đã đầy?',
  'Check the counter. On Level 1 it must read 16/16. At 15/16, look for a single uncovered square or tap Hint. Once the lid lifts, drag the extras over the opening one by one. Dropping the first spare locks Undo.': 'Hãy kiểm tra bộ đếm. Ở Màn 1 bộ đếm phải đạt 16/16. Nếu mới 15/16, hãy tìm một ô chưa được lấp hoặc chạm Gợi ý. Khi nắp thùng mở ra, kéo từng khối thừa thả vào miệng thùng. Thả khối thừa đầu tiên sẽ khóa nút Hoàn tác.',
  'Can I undo a cut in Block Puzzle Torture?': 'Tôi có thể hoàn tác sau khi cắt khối không?',
  'Undo reverses a placement. To get a cut block back in one piece, restart the current level. If you haven’t cut yet, check which side of the seam you need to keep before you swipe.': 'Nút Hoàn tác chỉ hoàn tác bước đặt khối. Để đưa khối đã cắt trở lại nguyên vẹn, hãy chơi lại màn hiện tại. Nếu chưa cắt, hãy kiểm tra kỹ bên nào cần giữ lại trước khi vuốt.',
  'Where is my progress saved?': 'Tiến trình chơi của tôi được lưu ở đâu?',
  'Block Puzzle saves cleared levels in this browser on this device. Return in the same browser to continue. Clearing site data can erase progress, and reloading can reset an unfinished board.': 'Block Puzzle lưu các màn đã vượt qua trong trình duyệt này trên thiết bị của bạn. Hãy quay lại bằng cùng trình duyệt để chơi tiếp. Xóa dữ liệu trang web có thể làm mất tiến trình, và tải lại trang có thể đặt lại bàn cờ đang chơi dở.',
  'How can I check a solution without losing my place?': 'Làm sao xem lời giải mà không mất chỗ đang chơi?',
  'Pause and choose View walkthrough. The level list opens in a new tab. Choose your level, check the next move, then switch back to the game and select Resume.': 'Tạm dừng và chọn Xem hướng dẫn. Danh sách màn chơi sẽ mở ra. Chọn màn của bạn, xem nước đi tiếp theo rồi quay lại trò chơi và bấm Tiếp tục.',
  'Can I replay a level or share my result?': 'Tôi có thể chơi lại màn cũ hoặc chia sẻ kết quả không?',
  'After your first win, open the pause menu to replay an earlier board. On the victory screen you can also save a picture of the finished tray, share it or copy a challenge link.': 'Sau chiến thắng đầu tiên, hãy mở menu tạm dừng để chơi lại các màn trước đó. Ở màn hình chiến thắng, bạn cũng có thể lưu ảnh bàn cờ đã giải, chia sẻ hoặc sao chép liên kết thách đấu.',
  'What is Utopia Mode?': 'Chế độ Utopia là gì?',
  'What is Friendly Mode (Magic Wand)?': 'Chế độ Thân thiện (Đũa phép) là gì?',
  // Utopia page (/utopia)
  'Block Puzzle Utopia Mode': 'Chế độ Utopia · Block Puzzle',
  'Three blocks, sixteen squares, one stubborn green foot. In Block Puzzle Utopia, you can move a square of the wooden tray with a hammer. Reach Classic Level 3 to unlock Utopia Mode, or pick up your last Utopia puzzle.': 'Ba khối, mười sáu ô vuông và một bàn chân xanh bướng bỉnh. Trong Block Puzzle Utopia, bạn dùng búa để di chuyển một ô vuông của khay gỗ. Đạt Màn 3 ở chế độ Cổ điển để mở khóa Utopia, hoặc tiếp tục màn Utopia đang chơi.',
  'Utopia Level 1 · Move the marked square down and left.': 'Utopia Màn 1 · Di chuyển ô được đánh dấu xuống dưới và sang trái.',
  'How does the hammer work in Utopia Mode?': 'Cây búa hoạt động như thế nào trong chế độ Utopia?',
  'Tap the hammer, then an empty square on the tray. Tap a highlighted space along the outside edge to attach it. Moving one square costs one repair. Utopia Level 1 gives you just one repair, so fit two blocks before you swing.': 'Chạm vào búa rồi chạm vào một ô trống trên khay. Chạm vào vị trí phát sáng dọc mép ngoài để gắn ô đó sang chỗ mới. Di chuyển một ô tốn một lượt sửa. Utopia Màn 1 chỉ cho bạn đúng một lượt sửa, nên hãy đặt hai khối vào trước khi vung búa.',
  'Block Puzzle Utopia Level 1 solution': 'Lời giải Block Puzzle Utopia Màn 1',
  'Why does the green block stick out?': 'Vì sao khối xanh lá bị thò ra ngoài?',
  'Green is five squares tall. The original Utopia board is only four. Look for a gap just left of teal and a new square one column farther left. If the new square sits directly under teal, restart Level 1 and count across from the left again.': 'Khối xanh lá cao năm ô, trong khi bàn cờ Utopia ban đầu chỉ cao bốn ô. Hãy tìm chỗ hở ngay bên trái khối xanh ngọc và đặt ô mới lệch thêm một cột sang trái. Nếu ô mới nằm ngay dưới khối xanh ngọc, hãy chơi lại Màn 1 và đếm lại từ mép trái.',
  'Utopia Mode vs. Classic': 'So sánh Chế độ Utopia và Cổ điển',
  'Utopia Mode questions': 'Câu hỏi về Chế độ Utopia',
  'Do I have to reach Level 25 to play Utopia Mode?': 'Tôi có phải đạt Màn 25 mới được chơi chế độ Utopia không?',
  'No — Utopia Mode unlocks as soon as you reach Classic Level 3. If you are still on Level 1 or 2, starting here opens Classic first; once you reach Level 3, you can enter Utopia directly from this page, the mode menu, or the top-right page corner.': 'Không — Chế độ Utopia mở khóa ngay khi bạn đạt Màn 3 ở chế độ Cổ điển. Nếu bạn vẫn đang ở Màn 1 hoặc 2, bấm bắt đầu tại đây sẽ mở Cổ điển trước; khi đạt Màn 3, bạn có thể vào thẳng Utopia từ trang này, menu chế độ hoặc góc trên bên phải.',
  'Does Block Puzzle Utopia change my Classic progress?': 'Chơi Utopia có làm thay đổi tiến trình Cổ điển không?',
  'Each mode remembers its own level in this browser. Open the mode menu and choose Classic to go back. A hammer repair never spends a Classic cut.': 'Mỗi chế độ lưu riêng màn chơi của mình trên trình duyệt này. Mở menu chế độ và chọn Cổ điển để quay lại. Một lượt sửa búa không bao giờ trừ lượt cắt của Cổ điển.',
  'Can I undo a repair in Utopia Mode?': 'Tôi có thể hoàn tác một lượt sửa búa trong Utopia không?',
  'Undo won’t put a moved square back. Restart the current Utopia level to try a different repair.': 'Nút Hoàn tác sẽ không đưa ô đã dời trở về chỗ cũ. Hãy chơi lại màn Utopia hiện tại để thử cách sửa khác.',
  'Does Utopia Level 20 unlock Bin Rescue?': 'Utopia Màn 20 có mở khóa Cứu hộ thùng không?',
  'Bin Rescue opens at Level 20 in Classic. Your Utopia level counts only toward the hammer puzzles.': 'Cứu hộ thùng mở ở Màn 20 trong chế độ Cổ điển. Màn Utopia chỉ tính cho các màn giải đố dùng búa.',
  'Back to the game': 'Quay lại trò chơi',
  'Explore Bin Rescue': 'Khám phá Cứu hộ thùng',
  'Classic level guides': 'Hướng dẫn các màn Cổ điển',
  // Friendly page (/friendly)
  'Block Puzzle Friendly': 'Block Puzzle Thân thiện',
  'Want to split a block and watch the two halves high-five? Press Play to open the same Classic game you play on the Block Puzzle homepage. When you reach Level 2, tap the star-tipped magic wand beside the scissors.': 'Bạn muốn tách một khối và ngắm hai nửa đập tay ăn mừng? Hãy bấm Chơi để mở trò Cổ điển giống như trên trang chủ Block Puzzle. Khi đến Màn 2, chạm vào cây đũa phép gắn sao bên cạnh cây kéo.',
  'Level 2 · One square at the tip, four in the base.': 'Màn 2 · Một ô ở chóp, bốn ô ở phần đế.',
  'How do I use the magic wand?': 'Dùng đũa phép như thế nào?',
  'Tap the wand, then choose the orange block. It grows so you can see the seams. Count the thin tip as the first row. Drag along the dotted line below row three, starting just outside one edge and finishing past the other. A mouse drag works the same way as a swipe.': 'Chạm vào đũa phép rồi chọn khối màu cam. Khối sẽ phóng to để bạn thấy rõ các đường rãnh. Tính phần chóp mảnh là hàng đầu tiên. Kéo dọc theo đường nét đứt bên dưới hàng thứ ba, bắt đầu từ ngay ngoài một cạnh và kết thúc qua cạnh đối diện. Kéo chuột cũng giống như vuốt tay.',
  'Which half fits the Level 2 gap?': 'Nửa nào vừa với chỗ trống ở Màn 2?',
  'Why won’t the magic wand split my block?': 'Vì sao đũa phép không tách khối của tôi?',
  'If the block stays in one piece, check the line first. A diagonal swipe or a swipe that stops inside the block can miss the seam. Try one straight stroke across the whole width. If the wand counter reads zero, restart the tray to try a different split.': 'Nếu khối vẫn nguyên vẹn, hãy kiểm tra lại đường vuốt. Vuốt chéo hoặc dừng giữa chừng trong khối có thể trượt khỏi đường rãnh. Hãy kéo một nét thẳng xuyên suốt toàn bộ chiều ngang. Nếu bộ đếm đũa phép về 0, hãy chơi lại khay để thử nhát tách khác.',
  'Magic wand or scissors?': 'Dùng đũa phép hay kéo?',
  'Block Puzzle Friendly FAQ': 'Câu hỏi thường gặp về Block Puzzle Thân thiện',
  'Why does the menu say Classic?': 'Vì sao trên menu lại ghi là Cổ điển?',
  'Block Puzzle Friendly is a way to play Classic. The block icon opens the same menu here and on the homepage. Choose the magic wand on the board whenever you want a friendly split.': 'Block Puzzle Thân thiện là một cách chơi trong chế độ Cổ điển. Biểu tượng khối mở cùng một menu ở đây và trên trang chủ. Hãy chọn đũa phép trên bàn cờ bất cứ khi nào bạn muốn tách khối nhẹ nhàng.',
  'Will I keep my level if I switch pages?': 'Chuyển sang trang khác có giữ được màn đang chơi không?',
  'Yes. Finish Level 2 here and the homepage opens at Level 3 in the same browser on this device. Your saved progress follows you between the two pages.': 'Có. Qua Màn 2 tại đây thì khi mở trang chủ trên cùng trình duyệt và thiết bị, bạn sẽ vào ngay Màn 3. Tiến trình được lưu đồng bộ giữa hai trang.',
  'Why are both tools missing on Level 1?': 'Vì sao cả hai công cụ đều không xuất hiện ở Màn 1?',
  'The first tray uses whole blocks. Fill all 16 squares and put the two extras in the bin. The scissors and magic wand appear on Level 2.': 'Khay đầu tiên chỉ dùng khối nguyên vẹn. Hãy lấp đủ 16 ô và bỏ hai khối thừa vào thùng rác. Kéo và đũa phép sẽ xuất hiện từ Màn 2.',
  'Both tools show 1. Do I get two cuts?': 'Cả hai công cụ đều hiện số 1. Vậy tôi có 2 lượt cắt phải không?',
  'You have one cut in total. You can switch tools before you swipe. Completing a split spends one cut from both counters, and neither half can be split again.': 'Bạn chỉ có tổng cộng một lượt cắt. Bạn có thể đổi công cụ trước khi vuốt. Khi tách xong, cả hai bộ đếm đều giảm đi 1 và hai nửa sau khi tách không thể cắt tiếp.',
  'Can I use the magic wand in Bin Rescue?': 'Tôi có thể dùng đũa phép trong Cứu hộ thùng không?',
  'Yes, on rescue boards that allow a split. If you see no tools, try fitting whole blocks. Daily Challenge uses scissors.': 'Có, trên các màn cứu hộ cho phép tách khối. Nếu không thấy công cụ nào, hãy thử ghép các khối nguyên. Thử thách mỗi ngày dùng kéo.',
  'Try the Utopia hammer': 'Thử búa Utopia',
  // Comments section
  'Join the discussion': 'Tham gia thảo luận',
  'Preview only · Likes and comments reset when you reload.': 'Chỉ xem trước · Lượt thích và bình luận sẽ đặt lại khi bạn tải lại trang.',
  'Cancel reply': 'Hủy trả lời',
  'Your comment': 'Bình luận của bạn',
  'Post comment': 'Gửi bình luận',
  'Posting…': 'Đang gửi…',
  'Posting is unavailable. Please refresh and try again.': 'Không thể gửi bình luận lúc này. Hãy tải lại trang và thử lại.',
  'Posted. Your comment is visible to everyone.': 'Đã đăng. Bình luận của bạn hiển thị cho mọi người.',
  'Comments couldn’t load. Check your connection and refresh to see the latest posts.': 'Không thể tải bình luận. Hãy kiểm tra kết nối và làm mới trang để xem các bài mới nhất.',
  'Reply': 'Trả lời',
  'Just now': 'Vừa xong',
  'Guest': 'Khách',
  'Practice the cuts →': 'Luyện cắt khối →',
  // Footer
  'Guides': 'Hướng dẫn',
  'Friendly Mode': 'Chế độ Thân thiện',
  'Walkthrough': 'Hướng dẫn giải',
  'Bin Rescue': 'Cứu hộ thùng',
  'Cut Guide': 'Hướng dẫn cắt',
  'Site': 'Trang web',
  'About': 'Giới thiệu',
  'Contact': 'Liên hệ',
  'Email': 'Email',
  'Legal': 'Pháp lý',
  'Original game by @aaffffffffff123': 'Trò chơi gốc bởi @aaffffffffff123',
  'All rights reserved.': 'Bảo lưu mọi quyền.',
  'Enable JavaScript to play. You can still read the instructions and browse all published guides.':
    'Hãy bật JavaScript để chơi. Bạn vẫn có thể đọc hướng dẫn và xem các bài giải đã đăng.',
};

const TITLE_VI: Record<string, string> = {
  'Block Puzzle Torture Game – Play Free Online | Block Puzzle':
    'Block Puzzle Torture – Chơi Miễn Phí Trực Tuyến | Block Puzzle',
  'Play Block Puzzle Utopia Online – Hammer Mode | Block Puzzle':
    'Chơi Block Puzzle Utopia Trực Tuyến – Chế độ Búa | Block Puzzle',
  'Play Block Puzzle Friendly – Magic Wand Guide | Block Puzzle':
    'Chơi Block Puzzle Thân thiện – Hướng dẫn Đũa phép | Block Puzzle',
};

/** Exact normalized innerHTML translations for mixed-tag inline elements (<p>, <li>, <a>, <strong>). */
const PAGE_HTML_VI: Record<string, string> = {
  // Home Level 1 steps with <b> coordinates
  '<b>C3</b> Tap the purple rectangle, then C3. It covers the bottom three rows on the right.':
    '<b>C3</b> Chạm vào hình chữ nhật màu tím, rồi chạm C3. Nó che ba hàng dưới bên phải.',
  '<b>A4</b> Place the teal L down the left edge, with its foot pointing right.':
    '<b>A4</b> Đặt khối chữ L màu xanh ngọc dọc mép trái, phần chân quay sang phải.',
  '<b>B1</b> Fit the lime L across the top. Its short arm reaches down beside purple.':
    '<b>B1</b> Đặt khối chữ L màu xanh lá nhạt ngang hàng trên. Nhánh ngắn của nó vươn xuống cạnh khối tím.',
  // Home paragraph with inline link
  'Tap Hint to check the next move. If the hint points at a piece you already placed, try lifting it first. For a full solution, choose your level in the <a href="/block-puzzle-torture-walkthrough">Block Puzzle Torture walkthrough</a>.':
    'Chạm Gợi ý để xem nước đi tiếp theo. Nếu gợi ý chỉ vào mảnh bạn đã đặt, hãy nhấc nó lên trước. Để xem lời giải đầy đủ, hãy chọn màn của bạn trong <a href="/block-puzzle-torture-walkthrough">hướng dẫn giải Block Puzzle Torture</a>.',
  // Home Levels 16–20 <details> paragraph with 5 links
  'Keep the right pink piece on <a href="/block-puzzle-torture-walkthrough/level-16">Level 16</a> and the left one on <a href="/block-puzzle-torture-walkthrough/level-17">Level 17</a>. For <a href="/block-puzzle-torture-walkthrough/level-18">Level 18</a>, save both tops. Switch to one cut on <a href="/block-puzzle-torture-walkthrough/level-19">Level 19</a>, then use two seven-square pieces on <a href="/block-puzzle-torture-walkthrough/level-20">Level 20</a>.':
    'Giữ mảnh hồng bên phải ở <a href="/block-puzzle-torture-walkthrough/level-16">Màn 16</a> và mảnh bên trái ở <a href="/block-puzzle-torture-walkthrough/level-17">Màn 17</a>. Với <a href="/block-puzzle-torture-walkthrough/level-18">Màn 18</a>, hãy giữ cả hai phần trên. Chuyển sang một nhát cắt ở <a href="/block-puzzle-torture-walkthrough/level-19">Màn 19</a>, rồi dùng hai mảnh bảy ô ở <a href="/block-puzzle-torture-walkthrough/level-20">Màn 20</a>.',
  // Home FAQ answers with links
  'Utopia Mode is an alternate hammer mode that unlocks at Classic Level 3. Instead of cutting blocks or tossing extras, use the hammer to move a square of the tray so every block fits. Your Utopia progress saves separately from Classic. <a href="/utopia">Play Utopia Mode →</a>':
    'Chế độ Utopia là chế độ dùng búa thay thế, mở khóa ở Màn 3 chế độ Cổ điển. Thay vì cắt khối hoặc vứt khối thừa, hãy dùng búa dời một ô của khay để mọi khối đều lọt vừa. Tiến trình Utopia được lưu riêng với Cổ điển. <a href="/utopia">Chơi chế độ Utopia →</a>',
  'From Level 2 onward, choose the star-tipped Magic Wand beside the scissors for a gentle split with playful animations. Both tools share the same cut count per level, while the Daily Challenge (open from Level 1) uses scissors only. <a href="/friendly">See the Magic Wand guide →</a>':
    'Từ Màn 2 trở đi, chọn Đũa phép gắn ngôi sao cạnh cây kéo để tách khối nhẹ nhàng kèm hiệu ứng vui nhộn. Cả hai công cụ dùng chung số lượt cắt mỗi màn, còn Thử thách mỗi ngày (mở từ Màn 1) chỉ dùng kéo. <a href="/friendly">Xem hướng dẫn Đũa phép →</a>',
  // Comments policy paragraph with Report link
  'Keep comments about the game. No spam, promotional links or personal information. We may remove these posts. <a href="/contact">Report a comment</a>':
    'Hãy bình luận xoay quanh trò chơi. Không spam, liên kết quảng cáo hoặc thông tin cá nhân. Chúng tôi có thể gỡ các bài viết vi phạm. <a href="/contact">Báo cáo bình luận</a>',
  // Footer privacy / terms links with inner <span>
  'Privacy<span> Policy</span>': 'Chính sách<span> bảo mật</span>',
  'Terms<span> of Service</span>': 'Điều khoản<span> dịch vụ</span>',
  // Utopia steps & compare
  '<strong>Start in the bottom right.</strong> Set teal against the right edge of the 4 × 4 tray, with its lowest square in the corner. Run the pink L along the top and down the second column.':
    '<strong>Bắt đầu ở góc dưới bên phải.</strong> Đặt khối xanh ngọc sát mép phải của khay 4 × 4 với ô thấp nhất ở góc. Đặt khối chữ L hồng dọc hàng trên và xuôi xuống cột thứ hai.',
  '<strong>Move the spare square.</strong> Count from the left along the bottom row. Use the hammer on the third square, just beside teal. Attach it below the second column, one row beyond the old edge.':
    '<strong>Di chuyển ô trống dư.</strong> Đếm từ trái sang trên hàng dưới cùng. Dùng búa vào ô thứ ba, ngay cạnh khối xanh ngọc. Gắn nó vào bên dưới cột thứ hai, vượt ra ngoài mép cũ một hàng.',
  '<strong>Slide green down the left side.</strong> Its little foot should sit in the new square. That fills all 16 spaces and leaves every block on the board.':
    '<strong>Trượt khối xanh lá dọc bên trái.</strong> Phần chân nhỏ của nó sẽ nằm lọt vào ô mới. Vậy là lấp đủ cả 16 ô và giữ được toàn bộ khối trên bàn.',
  'In <a href="/">Classic</a>, you can split blocks with scissors or a <a href="/friendly">magic wand</a> and toss the extras in the bin. In Utopia Mode you keep every block and use the hammer to change the shape of the board.':
    'Ở chế độ <a href="/">Cổ điển</a>, bạn tách khối bằng kéo hoặc <a href="/friendly">đũa phép</a> và vứt khối thừa vào thùng rác. Trong chế độ Utopia, bạn giữ lại tất cả các khối và dùng búa để thay đổi hình dạng bàn cờ.',
  // Friendly steps, tip & compare
  '<strong>Count the empty squares.</strong> With pink across the top and lime on the right, the gap holds five squares. The orange block has eight. You need to leave three behind.':
    '<strong>Đếm các ô trống.</strong> Với khối hồng nằm ngang trên cùng và xanh lá nhạt bên phải, khoảng trống còn lại đúng năm ô. Khối cam có tám ô, nên bạn cần bỏ lại ba ô.',
  '<strong>Check the shape before you swipe.</strong> The top three rows contain one square, then two, then two more. That gives you a little step at the top. A split one row higher would leave you with just three squares on that side.':
    '<strong>Kiểm tra hình dạng trước khi vuốt.</strong> Ba hàng trên cùng lần lượt có một ô, hai ô rồi hai ô nữa, tạo thành bậc nhỏ ở đỉnh. Nếu tách cao hơn một hàng, phía đó chỉ còn lại ba ô.',
  '<strong>Follow the tip.</strong> The two halves can trade places. Pick up the piece with a single square sticking up on the right. Slide that tip into the narrow gap beside pink.':
    '<strong>Nhìn theo phần chóp nhô lên.</strong> Hai nửa có thể đổi chỗ cho nhau. Chọn mảnh có một ô nhô lên ở bên phải rồi đẩy phần đầu đó vào khe hẹp cạnh khối hồng.',
  'Need a hand placing the other blocks? See the <a href="/block-puzzle-torture-walkthrough/level-2">numbered Level 2 solution</a>.':
    'Cần trợ giúp đặt các khối còn lại? Xem <a href="/block-puzzle-torture-walkthrough/level-2">lời giải đánh số Màn 2</a>.',
  'On the <a href="/">Classic board</a>, both tools make the same shapes. The difference is what the blocks do during the split. With the magic wand, both halves have faces and can hug or high-five. You can <a href="/blog/block-puzzle-friendly">see all four wand endings</a> without replaying the level.':
    'Trên <a href="/">bàn cờ Cổ điển</a>, cả hai công cụ đều tạo ra hình cắt giống nhau. Điểm khác biệt nằm ở phản ứng của khối khi tách: với đũa phép, hai nửa đều có khuôn mặt dễ thương và có thể ôm nhau hoặc đập tay. Bạn có thể <a href="/blog/block-puzzle-friendly">xem cả bốn hoạt ảnh đũa phép</a> mà không cần chơi lại màn.',
};

const SCRIPT_DATA = {
  textVi: PAGE_EXACT_TEXT_VI,
  htmlVi: PAGE_HTML_VI,
  titleVi: TITLE_VI,
};

export const VI_EN_SCRIPT_BLOCK = `<script id="obLangToggleScript">(function(){
var KEY='ob.ui.lang';
var DATA=${JSON.stringify(SCRIPT_DATA)};
var TEXT_VI=DATA.textVi;
var HTML_VI=DATA.htmlVi;
var TITLE_VI=DATA.titleVi;
var ORIG_TITLE=document.title;
var ATTR_VI={
  '#dockGuide':{title:'Hướng dẫn các màn','aria-label':'Hướng dẫn các màn'},
  '#obCut':{title:'Luyện cắt khối','aria-label':'Luyện cắt khối'},
  '.ob-cup':{title:'Bảng xếp hạng','aria-label':'Bảng xếp hạng'},
  '#heart':{'aria-label':'Thích trò chơi này'},
  '#talk':{'aria-label':'Xem bình luận'},
  '#invite':{'aria-label':'Chia sẻ trò chơi'},
  '#obFull':{title:'Toàn màn hình','aria-label':'Toàn màn hình'},
  '#obClose':{title:'Thoát toàn màn hình','aria-label':'Thoát toàn màn hình'},
  '#poke':{'aria-label':'Chạm vào khối tím nhỏ để nghe tiếng kêu'},
  'textarea#message':{placeholder:'Bạn đang ở màn nào? Hãy chia sẻ mẹo hoặc hỏi trợ giúp.'},
  '#post input[name="name"]':{placeholder:'Biệt danh (không bắt buộc)','aria-label':'Biệt danh (không bắt buộc)'}
};
var htmlOrig=new WeakMap();
var attrOrig=new WeakMap();
var HTML_SELS='p,li,summary,figcaption,h1,h2,h3,th,td,dt,dd,small,footer a';

function normHtml(s){
  return String(s||'').replace(/\\s+/g,' ').trim();
}
function saveOrigHtml(el){
  if(!htmlOrig.has(el))htmlOrig.set(el,el.innerHTML);
}
function saveOrigAttrs(el,keys){
  if(!attrOrig.has(el)){
    var o={};
    keys.forEach(function(k){if(el.hasAttribute(k))o[k]=el.getAttribute(k);});
    attrOrig.set(el,o);
  }
}
function translateRichBlocks(root,toVi){
  if(!root)return;
  root.querySelectorAll(HTML_SELS).forEach(function(el){
    if(el.closest('#obLangToggle'))return;
    if(el.querySelector('input,textarea,select,button,form,details,dialog'))return;
    saveOrigHtml(el);
    var orig=htmlOrig.get(el);
    var key=normHtml(orig);
    var vi=HTML_VI[key];
    if(vi){
      var next=toVi?vi:orig;
      if(el.innerHTML!==next)el.innerHTML=next;
    }
  });
}
function translateTextNodes(root,toVi){
  if(!root)return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  var node;
  while((node=w.nextNode())){
    var parent=node.parentElement;
    if(!parent||parent.tagName==='SCRIPT'||parent.tagName==='STYLE'||parent.closest('#obLangToggle,#play'))continue;
    var raw=node.nodeValue||'';
    var trimmed=raw.trim();
    if(!trimmed)continue;
    if(!node.__obOrig){
      // Handle dynamic strings created after initial load
      if(/^Your rating: \\d+\\/5$/.test(trimmed)||/^Đánh giá của bạn: \\d+\\/5$/.test(trimmed)){
        var mRate=trimmed.match(/(\\d+\\/5)/);
        if(mRate)node.__obOrig='Your rating: '+mRate[1];
      }else if(/^·\\s*[\\d,.]+ ratings?( \\(preview\\))?$/.test(trimmed)){
        node.__obOrig=trimmed;
      }else{
        var cmVi=trimmed.match(/^·\\s*([\\d,.]+)\\s+lượt đánh giá( \\(xem trước\\))?$/);
        if(cmVi){
          node.__obOrig='· '+cmVi[1]+' ratings'+(cmVi[2]?' (preview)':'');
        }else if(trimmed==='Đánh giá trò chơi này'){
          node.__obOrig='Rate this game';
        }else if(trimmed==='Đang đồng bộ…'){
          node.__obOrig='Syncing…';
        }else if(trimmed==='Chơi tiếp trên mọi thiết bị'){
          node.__obOrig='Continue on any device';
        }else if(trimmed==='Đăng nhập'){
          node.__obOrig='Sign in';
        }else if(trimmed==='Tài khoản'){
          node.__obOrig='Account';
        }else if(trimmed==='Đang đồng bộ tiến trình…'){
          node.__obOrig='Syncing progress…';
        }else if(trimmed==='Hằng ngày'){
          node.__obOrig='Daily';
        }else if(/^Replying to .+/.test(trimmed)){
          node.__obOrig=trimmed;
        }else{
          node.__obOrig=trimmed;
        }
      }
    }
    var en=node.__obOrig;
    var vi=TEXT_VI[en];
    if(!vi){
      var rm=en.match(/^Your rating: (\\d+\\/5)$/);
      if(rm)vi='Đánh giá của bạn: '+rm[1];
      var cm=en.match(/^·\\s*([\\d,.]+) ratings?( \\(preview\\))?$/);
      if(cm)vi='· '+cm[1]+' lượt đánh giá'+(cm[2]?' (xem trước)':'');
      var rp=en.match(/^Replying to (.+)$/);
      if(rp)vi='Đang trả lời '+rp[1];
    }
    if(vi){
      var target=toVi?vi:en;
      if(trimmed!==target)node.nodeValue=raw.replace(trimmed,target);
    }
  }
}
function syncPlayDataset(toVi){
  var play=document.getElementById('play');
  if(!play)return;
  if(!play.dataset.retry){
    var ps=play.querySelector('span');
    if(ps){
      if(!ps.__obOrigLabel){
        var curLbl=(ps.textContent||'').trim();
        ps.__obOrigLabel=curLbl==='Chơi'?'Play':curLbl;
      }
      var enLabel=ps.__obOrigLabel;
      var viLabel=TEXT_VI[enLabel]||'Chơi';
      var want=toVi?viLabel:enLabel;
      if(ps.textContent!==want)ps.textContent=want;
    }
  }else{
    var rspan=play.querySelector('span');
    if(rspan){
      var target=toVi?'Thử lại':'Retry';
      if(rspan.textContent!==target)rspan.textContent=target;
    }
  }
  if(play.dataset.level){
    if(!play.__obOrigDataLevel){
      var m=play.dataset.level.match(/^(?:Level|Màn)\\s+(\\d+)$/);
      if(m)play.__obOrigDataLevel='Level '+m[1];
    }
    if(play.__obOrigDataLevel){
      var num=play.__obOrigDataLevel.replace('Level ','');
      var dl=toVi?('Màn '+num):play.__obOrigDataLevel;
      if(play.dataset.level!==dl)play.dataset.level=dl;
      var al=toVi?('Chơi màn '+num):('Play level '+num);
      if(play.getAttribute('aria-label')!==al)play.setAttribute('aria-label',al);
    }
  }
}
function syncGameFrame(lang,isManual){
  try{
    localStorage.setItem('bp.language',lang);
    localStorage.setItem('bp.utopia.language',lang);
    if(isManual)localStorage.setItem('ob.lang.mode.v1','manual');
  }catch(_){}
  var frame=document.getElementById('game');
  if(!frame)return;
  frame.dataset.obLang=lang;
  try{
    if(frame.contentWindow){
      frame.contentWindow.postMessage({kind:'ob-sky-ctrl',op:'lang',lang:lang},'*');
    }
  }catch(_){}
  try{
    var doc=frame.contentDocument;
    if(doc){
      if(doc.documentElement&&doc.documentElement.lang!==lang)doc.documentElement.lang=lang;
      var sel=doc.querySelector('[data-language-select]');
      if(sel&&sel.value!==lang&&Array.from(sel.options||[]).some(function(o){return o.value===lang;})){
        sel.value=lang;
        sel.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
  }catch(_){}
}
var deferredInstall=null;
function isPwaStandalone(){
  try{
    return (window.matchMedia&&(window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches))||window.navigator.standalone===true;
  }catch(_){return false;}
}
function isIosSafari(){
  try{
    var ua=navigator.userAgent||'';
    var ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    return ios&&/Safari/.test(ua)&&!/CriOS|FxiOS|EdgiOS/.test(ua);
  }catch(_){return false;}
}
function updateInstallTexts(){
  var chip=document.getElementById('obInstallChip');
  var vi=document.documentElement.lang==='vi';
  if(chip)chip.textContent=vi?'Cài đặt chơi toàn màn hình':'Install fullscreen app';
  var dis=document.getElementById('obInstallDismiss');
  if(dis)dis.setAttribute('aria-label',vi?'Đóng':'Dismiss');
  var dlg=document.getElementById('obInstallIos');
  if(dlg){
    var h=dlg.querySelector('h3');
    var p=dlg.querySelector('p');
    var b=dlg.querySelector('button');
    if(h)h.textContent=vi?'Thêm ra màn hình chính':'Add to Home Screen';
    if(p)p.textContent=vi?'Chạm nút Chia sẻ (⎋) ở thanh trình duyệt rồi chọn "Thêm vào MH chính" để mở game không có thanh địa chỉ.':'Tap Share (⎋) then choose "Add to Home Screen" to launch without the browser address bar.';
    if(b)b.textContent=vi?'Đã hiểu':'Got it';
  }
}
function showInstallChip(mode){
  try{if(localStorage.getItem('ob.pwa.dismissed')==='1')return;}catch(_){}
  if(isPwaStandalone()||document.getElementById('obInstallWrap'))return;
  var wrap=document.createElement('div');
  wrap.id='obInstallWrap';
  wrap.innerHTML='<button type="button" id="obInstallChip"></button><button type="button" id="obInstallDismiss">&times;</button>';
  document.body.appendChild(wrap);
  updateInstallTexts();
  var chip=document.getElementById('obInstallChip');
  var dis=document.getElementById('obInstallDismiss');
  if(dis)dis.addEventListener('click',function(){
    try{localStorage.setItem('ob.pwa.dismissed','1');}catch(_){}
    wrap.remove();
  });
  if(chip)chip.addEventListener('click',function(){
    if(mode==='prompt'&&deferredInstall){
      var p=deferredInstall;
      deferredInstall=null;
      try{p.prompt();}catch(_){}
      wrap.remove();
    }else{
      var dlg=document.getElementById('obInstallIos');
      if(!dlg){
        dlg=document.createElement('dialog');
        dlg.id='obInstallIos';
        dlg.innerHTML='<h3></h3><p></p><button type="button"></button>';
        document.body.appendChild(dlg);
        dlg.querySelector('button').addEventListener('click',function(){dlg.close();});
        dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});
      }
      updateInstallTexts();
      try{dlg.showModal();}catch(_){}
    }
  });
}
function setupPwaInstall(){
  if(isPwaStandalone())return;
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();
    deferredInstall=e;
    showInstallChip('prompt');
  });
  window.addEventListener('appinstalled',function(){
    deferredInstall=null;
    var w=document.getElementById('obInstallWrap');
    if(w)w.remove();
  });
  if(isIosSafari()){
    setTimeout(function(){if(!deferredInstall)showInstallChip('ios');},1800);
  }
}
var applying=false;
function apply(lang,persist){
  if(applying)return;
  applying=true;
  try{
    var toVi=lang==='vi';
    lang=toVi?'vi':'en';
    document.documentElement.lang=lang;
    document.documentElement.classList.remove('ob-i18n-pending');
    if(toVi&&TITLE_VI[ORIG_TITLE])document.title=TITLE_VI[ORIG_TITLE];
    else document.title=ORIG_TITLE;
    if(persist){try{localStorage.setItem(KEY,lang);}catch(_){}}
    var toggle=document.getElementById('obLangToggle');
    if(toggle){
      toggle.querySelectorAll('button[data-ob-lang]').forEach(function(b){
        var active=b.getAttribute('data-ob-lang')===lang;
        b.classList.toggle('is-active',active);
        b.setAttribute('aria-pressed',active?'true':'false');
      });
    }
    Object.keys(ATTR_VI).forEach(function(sel){
      var map=ATTR_VI[sel];
      var keys=Object.keys(map);
      document.querySelectorAll(sel).forEach(function(el){
        saveOrigAttrs(el,keys);
        var orig=attrOrig.get(el);
        keys.forEach(function(k){
          if(toVi)el.setAttribute(k,map[k]);
          else if(k in orig)el.setAttribute(k,orig[k]);
        });
      });
    });
    var header=document.querySelector('header');
    var main=document.querySelector('main');
    var footer=document.querySelector('footer');
    [header,main,footer].forEach(function(section){
      if(!section)return;
      translateRichBlocks(section,toVi);
      translateTextNodes(section,toVi);
    });
    var status=document.getElementById('status');
    if(status&&status.textContent)translateTextNodes(status,toVi);
    var modeBtn=document.querySelector('.ob-mode-btn');
    if(modeBtn)translateTextNodes(modeBtn,toVi);
    var modeMenu=document.getElementById('ob-mode-menu');
    if(modeMenu)translateTextNodes(modeMenu,toVi);
    var syncBar=document.getElementById('obSyncBar');
    if(syncBar)translateTextNodes(syncBar,toVi);
    var ranks=document.getElementById('obRanks');
    if(ranks)translateTextNodes(ranks,toVi);
    syncPlayDataset(toVi);
    updateInstallTexts();
    var frameEl=document.getElementById('game');
    if(frameEl)frameEl.dataset.obLang=lang;
    if(persist)syncGameFrame(lang,true);
    try{window.dispatchEvent(new Event('languagechange'));}catch(_){}
  }finally{
    applying=false;
    document.documentElement.classList.remove('ob-i18n-pending');
  }
}
function initialLang(){
  try{
    var saved=localStorage.getItem(KEY);
    if(saved==='vi'||saved==='en')return saved;
    var mode=localStorage.getItem('ob.lang.mode.v1');
    var gameSaved=localStorage.getItem('bp.language');
    if(gameSaved==='vi')return 'vi';
    if(gameSaved==='en'&&mode==='manual')return 'en';
    var nav=((Array.isArray(navigator.languages)&&navigator.languages[0])||navigator.language||'').toLowerCase();
    if(nav.indexOf('vi')===0)return 'vi';
  }catch(_){}
  return 'en';
}
var cur=initialLang();
function mount(){
  var toggle=document.getElementById('obLangToggle');
  if(toggle&&!toggle.__obBound){
    toggle.__obBound=true;
    toggle.addEventListener('click',function(e){
      var b=e.target&&e.target.closest&&e.target.closest('button[data-ob-lang]');
      if(!b)return;
      cur=b.getAttribute('data-ob-lang')==='vi'?'vi':'en';
      apply(cur,true);
    });
  }
  var frame=document.getElementById('game');
  if(frame&&!frame.__obLangLoad){
    frame.__obLangLoad=true;
    frame.addEventListener('load',function(){
      var savedUi=localStorage.getItem(KEY);
      var mode=localStorage.getItem('ob.lang.mode.v1');
      if(savedUi==='vi'||(savedUi==='en'&&mode==='manual')){
        syncGameFrame(savedUi,true);
      }else if(!savedUi&&cur==='vi'&&mode!=='manual'){
        syncGameFrame('vi',false);
      }
    });
  }
  ['status','game-rating','posts','share-note','dockPlay','obSyncBar'].forEach(function(id){
    var el=document.getElementById(id);
    if(el&&!el.__obMo){
      el.__obMo=true;
      new MutationObserver(function(){
        if(!applying&&document.documentElement.lang==='vi'){
          translateRichBlocks(el,true);
          translateTextNodes(el,true);
        }
      }).observe(el,{childList:true,characterData:true,subtree:true});
    }
  });
  var play=document.getElementById('play');
  if(play&&!play.__obMo){
    play.__obMo=true;
    new MutationObserver(function(){
      if(!applying)syncPlayDataset(document.documentElement.lang==='vi');
    }).observe(play,{attributes:true,attributeFilter:['data-level','data-retry'],childList:true,subtree:true});
  }
  apply(cur,false);
  if(cur==='vi')syncGameFrame('vi');
  setupPwaInstall();
}
window.obSetUiLang=function(lang){
  var next=lang==='vi'?'vi':'en';
  if(next===cur&&document.documentElement.lang===next)return;
  cur=next;
  apply(cur,true);
};
window.obGetUiLang=function(){return cur;};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
else mount();
})();</script>`;

/** Inject (or cleanly upgrade) the VI | EN language toggle widget into a main OuchBlocks HTML page (idempotent). */
export function injectViEnSwitcher(html: string): string {
  let out = html
    .replace(/<style id="obLangBootStyle">[\s\S]*?<\/style>/g, '')
    .replace(/<script id="obLangBoot">[\s\S]*?<\/script>/g, '')
    .replace(/<style id="obLangToggleStyle">[\s\S]*?<\/style>/g, '')
    .replace(/<script id="obLangToggleScript">[\s\S]*?<\/script>/g, '');

  if (/<meta\s+charset=["']utf-8["']\s*>/i.test(out)) {
    out = out.replace(/<meta\s+charset=["']utf-8["']\s*>/i, (m) => `${m}${OB_LANG_BOOT_HTML}`);
  } else if (out.includes('<head>')) {
    out = out.replace('<head>', `<head>${OB_LANG_BOOT_HTML}`);
  }

  out = out.replace('</head>', `${VI_EN_STYLE_BLOCK}</head>`);
  if (!out.includes('id="obLangToggle"')) {
    const navClose = out.indexOf('</nav>');
    if (navClose !== -1) {
      out = out.slice(0, navClose) + VI_EN_BUTTON_HTML + out.slice(navClose);
    }
  }
  out = out.replace('</body>', `${VI_EN_SCRIPT_BLOCK}</body>`);
  return out;
}
