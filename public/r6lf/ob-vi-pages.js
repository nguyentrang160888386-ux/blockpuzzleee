(function () {
  'use strict';
  if (document.getElementById('obLangToggle') || document.getElementById('obLangToggleScript')) return;

  var KEY = 'ob.ui.lang';
  var css = [
    '.ob-lang-toggle{display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:999px;background:#fff;border:1.5px solid #bfe3da;box-shadow:0 2px 0 #bfe3da66;margin-left:6px;flex:none;vertical-align:middle}',
    '.ob-lang-toggle button{border:0;background:transparent;color:#214e6b;font:800 12px/1 Fredoka,"Nunito",system-ui,sans-serif;letter-spacing:.02em;padding:5px 9px;border-radius:999px;cursor:pointer;transition:background .15s,color .15s;white-space:nowrap}',
    '.ob-lang-toggle button:hover{background:#eaf8f4}',
    '.ob-lang-toggle button.is-active{background:#ffe066;color:#4f2e08;box-shadow:0 1px 0 #d9aa20}',
    '.ob-lang-toggle button:focus-visible{outline:2px solid #216084;outline-offset:1px}',
    '@media(max-width:520px){.ob-lang-toggle{margin-left:2px;padding:2px}.ob-lang-toggle button{padding:4px 7px;font-size:11px}}'
  ].join('');

  var style = document.createElement('style');
  style.id = 'obLangToggleStyle';
  style.textContent = css;
  document.head.appendChild(style);

  var COLOR_VI = {
    'sky blue': 'xanh da trời',
    'purple': 'tím',
    'teal': 'xanh ngọc',
    'lime': 'xanh lá',
    'pink': 'hồng',
    'orange': 'cam',
    'blue': 'xanh dương',
    'green': 'xanh lục',
    'yellow': 'vàng',
    'coral': 'đỏ san hô',
    'lilac': 'tím nhạt',
    'raspberry': 'đỏ mâm xôi'
  };

  var SIDE_VI = {
    'top': 'trên',
    'bottom': 'dưới',
    'left': 'trái',
    'right': 'phải',
    'upper': 'trên',
    'lower': 'dưới'
  };

  var MONTH_VI = {
    'Jan': 'Thg 1', 'Feb': 'Thg 2', 'Mar': 'Thg 3', 'Apr': 'Thg 4',
    'May': 'Thg 5', 'Jun': 'Thg 6', 'Jul': 'Thg 7', 'Aug': 'Thg 8',
    'Sep': 'Thg 9', 'Oct': 'Thg 10', 'Nov': 'Thg 11', 'Dec': 'Thg 12',
    'January': 'tháng 1', 'February': 'tháng 2', 'March': 'tháng 3', 'April': 'tháng 4',
    'June': 'tháng 6', 'July': 'tháng 7', 'August': 'tháng 8', 'September': 'tháng 9',
    'October': 'tháng 10', 'November': 'tháng 11', 'December': 'tháng 12'
  };

  function cVi(c) {
    return COLOR_VI[String(c || '').toLowerCase()] || c;
  }

  function sVi(s) {
    return SIDE_VI[String(s || '').toLowerCase()] || s;
  }

  function dateVi(str) {
    var m = /^(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2}),\s*(\d{4})$/i.exec(String(str || '').trim());
    if (!m) return str;
    var mon = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
    var mName = MONTH_VI[mon] || mon;
    if (/^Thg/i.test(mName)) return m[2] + ' ' + mName + ', ' + m[3];
    return 'ngày ' + m[2] + ' ' + mName + ' năm ' + m[3];
  }

  function sparesVi(seq) {
    return seq.split(/\s*→\s*/).map(function (part) {
      var p = part.trim();
      var m = /^(top|bottom|left|right)\s+(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)\s+(piece|block)$/i.exec(p);
      if (m) return 'mảnh ' + cVi(m[2]) + ' bên ' + sVi(m[1]);
      m = /^(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)\s+block$/i.exec(p);
      if (m) return 'khối ' + cVi(m[1]);
      m = /^(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)\s+piece$/i.exec(p);
      if (m) return 'mảnh ' + cVi(m[1]);
      return p;
    }).join(' → ');
  }

  var EXACT = {
    // Header & shared navigation
    'Modes': 'Chế độ',
    'Classic': 'Cổ điển',
    'Scissors or wand': 'Kéo hoặc đũa phép',
    'Utopia': 'Utopia',
    'New': 'Mới',
    'Reshape the board': 'Tái tạo bàn cờ',
    'Friendly': 'Friendly',
    'Magic wand split': 'Tách bằng đũa phép',
    'Guide': 'Hướng dẫn',
    'Guides': 'Hướng dẫn',
    'Cut practice': 'Luyện cắt',
    'Leaderboard': 'Bảng xếp hạng',
    'Play': 'Chơi',
    'Utopia Mode': 'Chế độ Utopia',
    'Friendly Mode': 'Chế độ Friendly',
    'Walkthrough': 'Giải màn',
    'Walkthroughs': 'Giải màn',
    'Bin Rescue': 'Cứu hộ thùng rác',
    'Cut Guide': 'Hướng dẫn cắt',
    'Site': 'Trang web',
    'About': 'Giới thiệu',
    'Contact': 'Liên hệ',
    'Email': 'Email',
    'Legal': 'Pháp lý',
    'Privacy Policy': 'Chính sách bảo mật',
    'Privacy Policy | Block Puzzle': 'Chính sách bảo mật | Block Puzzle',
    'Terms of Service': 'Điều khoản dịch vụ',
    'Terms of Service | Block Puzzle': 'Điều khoản dịch vụ | Block Puzzle',
    'Home': 'Trang chủ',
    'Menu': 'Menu',
    'Close': 'Đóng',
    'Back': 'Quay lại',
    'Next': 'Tiếp theo',
    'Previous': 'Trước',
    'Skip to content': 'Bỏ qua đến nội dung',
    'Daily Challenge': 'Thử thách hằng ngày',
    'Top Solutions': 'Lời giải nổi bật',
    'Back to top': 'Về đầu trang',

    // Leaderboard
    'Block Puzzle Torture Leaderboard': 'Bảng xếp hạng Block Puzzle Torture',
    'Block Puzzle Torture Leaderboard Top 100 (2026) | Block Puzzle': 'Bảng xếp hạng Top 100 Block Puzzle Torture (2026) | Block Puzzle',
    'Top 100': 'Top 100',
    'Top 100 players': 'Top 100 người chơi',
    'Global': 'Toàn cầu',
    'Weekly': 'Tuần này',
    'Rescue': 'Cứu hộ',
    'Updated daily': 'Cập nhật hằng ngày',
    'Live': 'Trực tiếp',
    'Snapshot Live': 'Dữ liệu trực tiếp',
    'You': 'Bạn',
    'Checking': 'Đang kiểm tra',
    'Unavailable': 'Không khả dụng',
    'No score yet': 'Chưa có điểm',
    'Rank pending': 'Đang chờ xếp hạng',
    'Rank': 'Hạng',
    'Player': 'Người chơi',
    'Levels': 'Màn',
    'Rescues': 'Cứu hộ',
    'No players yet.': 'Chưa có người chơi nào.',
    'No matching name. Try a shorter search.': 'Không tìm thấy tên phù hợp. Hãy thử từ khóa ngắn hơn.',
    'Back to leaderboard': 'Về đầu bảng xếp hạng',
    'Play Block Puzzle': 'Chơi Block Puzzle',
    'Practice cuts': 'Luyện cắt khối',
    'How to read the scores': 'Cách đọc điểm xếp hạng',
    'Block Puzzle ranks the top 100 players by main levels, weekly clears and Bin Rescue wins.': 'Block Puzzle xếp hạng top 100 người chơi theo số màn chính đã qua, số màn mới trong tuần và số lượt thắng Cứu hộ thùng rác.',
    'All-time main levels cleared on Block Puzzle. Earlier saves count.': 'Tổng số màn chính đã vượt qua trên Block Puzzle (tính cả bản lưu cũ).',
    'New main levels since Monday at 00:00 GMT+7 (VN).': 'Các màn chính mới vượt qua tính từ Thứ Hai lúc 00:00 GMT+7 (giờ VN).',
    'All-time Bin Rescue puzzles completed, including earlier saves.': 'Tổng số màn Cứu hộ thùng rác đã hoàn thành (tính cả bản lưu cũ).',
    'Each leaderboard keeps the ranks returned by the game, including ties. Search filters the 100 displayed names without renumbering anyone. Two players can share a nickname. Check their scores as well.': 'Mỗi bảng xếp hạng giữ nguyên thứ hạng từ trò chơi, bao gồm cả trường hợp đồng hạng. Tìm kiếm chỉ lọc 100 tên đang hiển thị mà không đánh số lại. Hai người chơi có thể trùng biệt danh — hãy xem cả điểm số của họ.',
    'How to reach the Top 100': 'Cách lọt vào Top 100',
    'Compare your score with the last score on the selected leaderboard. If the last score is 56 and you have cleared 53 levels, four new clears put you at 57. Another player can move the cutoff while you play.': 'Hãy so sánh điểm của bạn với mốc điểm cuối bảng đang chọn. Nếu mốc cuối là 56 và bạn đã qua 53 màn, vượt thêm 4 màn mới sẽ đưa bạn lên 57. Người chơi khác cũng có thể nâng mốc điểm trong lúc bạn chơi.',
    'Use the level walkthrough to get past a difficult tray. You can check your own rank in the game even when your name is outside this list.': 'Xem hướng dẫn giải màn để vượt qua những khay khó. Bạn vẫn có thể xem hạng của chính mình trong trò chơi ngay cả khi tên bạn chưa nằm trong danh sách này.',
    'Leaderboard FAQ': 'Câu hỏi thường gặp về bảng xếp hạng',
    'Does replaying a level improve my score?': 'Chơi lại màn cũ có tăng điểm không?',
    'Replaying an earlier tray leaves your all-time best unchanged. Clear a new main level to raise it.': 'Chơi lại màn đã qua sẽ không làm tăng kỷ lục. Hãy vượt qua một màn chính mới để cộng thêm điểm.',
    'Does the leaderboard include Bin Rescue?': 'Bảng xếp hạng có tính Cứu hộ thùng rác không?',
    'Yes. Choose Rescue for all-time Bin Rescue wins, Weekly for new main levels since Monday at 00:00 GMT+7 (giờ VN), or Global for all-time main progress.': 'Có. Chọn mục Cứu hộ để xem tổng số lần cứu hộ thùng rác, Tuần này cho màn chính mới từ Thứ Hai 00:00 GMT+7 (giờ VN), hoặc Toàn cầu cho tổng tiến trình màn chính.',
    'When do the ranks change?': 'Khi nào bảng xếp hạng được cập nhật?',
    'The Top 100 updates daily at 00:00 GMT+7 (giờ VN). Your rank uses the score saved for this browser on the selected board. It can change before the daily list updates. An ≈ marks an estimated rank outside the Top 100.': 'Top 100 được cập nhật hằng ngày lúc 00:00 GMT+7 (giờ VN). Thứ hạng của bạn dùng điểm đã lưu trên trình duyệt/tài khoản ở bảng đang chọn và có thể thay đổi trước khi danh sách ngày cập nhật. Ký hiệu ≈ là thứ hạng ước tính khi bạn ở ngoài Top 100.',
    'Unranked': 'Chưa xếp hạng',
    'Not ranked yet': 'Chưa có hạng',
    'Play to rank': 'Chơi để lên hạng',
    'Retry': 'Thử lại',
    'Offline': 'Ngoại tuyến',
    'Clear a level to join.': 'Vượt qua một màn để tham gia.',

    // Walkthrough / Bin / Cut shared UI
    'Block Puzzle Torture Walkthrough': 'Hướng dẫn giải Block Puzzle Torture',
    'Block Puzzle Torture Walkthrough – Levels 1–30 | Block Puzzle': 'Hướng dẫn giải Block Puzzle Torture – Màn 1–30 | Block Puzzle',
    'Block Puzzle Torture Bin Rescue': 'Cứu hộ thùng rác Block Puzzle Torture',
    'How to Unlock Bin Rescue in Block Puzzle Torture': 'Cách mở khóa Cứu hộ thùng rác trong Block Puzzle Torture',
    'How to Cut Blocks in Block Puzzle Torture': 'Cách cắt khối trong Block Puzzle Torture',
    'Block Puzzle Torture Cut Guide – 43 Cuts | Block Puzzle': 'Hướng dẫn cắt khối Block Puzzle Torture – 43 nhát cắt | Block Puzzle',
    'Choose a level': 'Chọn màn chơi',
    'Choose a cut': 'Chọn nhát cắt',
    'How to play': 'Cách chơi',
    'Bin Rescue FAQ': 'Câu hỏi thường gặp về Cứu hộ thùng rác',
    'Step by step': 'Hướng dẫn từng bước',
    'Quick help': 'Trợ giúp nhanh',
    'Solution': 'Lời giải',
    'Reached Level 20?': 'Đã đến Màn 20?',
    'Block Puzzle Torture walkthrough by level': 'Hướng dẫn Block Puzzle Torture theo từng màn',
    'What does a finished tray look like?': 'Khay hoàn chỉnh trông như thế nào?',
    'Is there a Block Puzzle Torture walkthrough for every level?': 'Có hướng dẫn cho tất cả các màn không?',
    'All 43 cuts': 'Tất cả 43 nhát cắt',
    'Block Puzzle Torture cut guide': 'Hướng dẫn cắt khối Block Puzzle Torture',
    'Play this level': 'Chơi màn này',
    'Play Level': 'Chơi Màn',
    'Next level': 'Màn tiếp theo',
    'Previous level': 'Màn trước',
    'All levels': 'Tất cả các màn',
    'All bins': 'Tất cả màn thùng rác',
    'All bin levels': 'Tất cả màn thùng rác',
    'All guides': 'Tất cả hướng dẫn',
    'Main levels': 'Các màn chính',
    'Practice the cuts': 'Luyện các nhát cắt',
    'Main walkthrough': 'Hướng dẫn màn chính',
    'Bin Rescue guide': 'Hướng dẫn Cứu hộ thùng rác',
    'Bin guides': 'Hướng dẫn thùng rác',
    'Cut guide': 'Hướng dẫn cắt',
    'No cuts': 'Không cần cắt',
    '0 cuts': '0 lượt cắt',
    '1 cut': '1 lượt cắt',
    'Steps': 'Các bước',
    'Pieces': 'Số khối',
    'Board size': 'Kích thước bàn',
    'Goal': 'Mục tiêu',
    'Hint': 'Gợi ý',
    'Open the game': 'Mở trò chơi',
    'Play now': 'Chơi ngay',
    'See solution': 'Xem lời giải',
    'Show solution': 'Hiện lời giải',
    'Hide solution': 'Ẩn lời giải',
    'Show steps': 'Hiện các bước',
    'Show starting board': 'Hiện bàn cờ ban đầu',
    'Starting board': 'Bàn cờ ban đầu',
    'Current layout': 'Bố cục hiện tại',
    'Earlier layout': 'Bố cục cũ',
    'Different board? Show the earlier layout': 'Bàn cờ khác? Xem bố cục cũ',
    'Show cut': 'Xem cách cắt',
    'Next cut →': 'Nhát cắt tiếp →',
    'First cut ↻': 'Nhát cắt đầu ↻',
    'Try again': 'Thử lại',
    'Reload scene': 'Tải lại khung hình',
    'Cutting…': 'Đang cắt…',
    'Loading…': 'Đang tải…',
    'Loading game…': 'Đang tải trò chơi…',
    '3D view unavailable': 'Không thể hiển thị khung 3D',
    'Enable WebGL or use the written steps below.': 'Hãy bật WebGL hoặc xem hướng dẫn từng bước bên dưới.',
    'Swipe across the dashed line, from left to right.': 'Vuốt ngang theo đường nét đứt, từ trái sang phải.',
    'Swipe down the dashed line, from top to bottom.': 'Vuốt dọc theo đường nét đứt, từ trên xuống dưới.',
    'Try again. Follow the dashed line all the way across the block.': 'Thử lại. Vuốt theo đường nét đứt đi hết bề rộng khối.',
    'Watch how the two pieces separate.': 'Quan sát cách hai nửa tách rời nhau.',
    'Tap targets': 'Vị trí chạm',
    'Numbers show where to tap for each step.': 'Các con số chỉ vị trí cần chạm cho từng bước.',
    'Numbers mark tap targets.': 'Các con số đánh dấu vị trí chạm.',
    'Numbers mark tap targets. Skip the dark squares.': 'Các con số đánh dấu vị trí chạm. Bỏ qua các ô tối màu.',
    '1. Tap the scissors next to Hint.': '1. Chạm cây kéo bên cạnh nút Gợi ý (Hint).',
    '2. Tap orange to bring it over the tray.': '2. Chạm khối cam để đưa lên khu vực cắt.',
    'How was this route checked?': 'Cách giải này được kiểm tra như thế nào?',
    'Where to next?': 'Đi tiếp đâu?',
    'Check your answer': 'Kiểm tra đáp án',
    'Try it in the game': 'Thử ngay trong game',
    'Start from Level 1': 'Bắt đầu từ Màn 1',
    'Jump to level': 'Chuyển nhanh tới màn',
    'Jump to hints and tap order': 'Chuyển tới gợi ý và thứ tự chạm',
    'Frequently asked questions': 'Câu hỏi thường gặp',
    'FAQ': 'Câu hỏi thường gặp',
    'More guides': 'Hướng dẫn khác',
    'Related guides': 'Hướng dẫn liên quan',
    'Tip': 'Mẹo',
    'Tips': 'Mẹo chơi',
    'Read the cut guide': 'Xem hướng dẫn cắt',
    'Practice cutting blocks →': 'Luyện cắt khối →',
    'Play the game →': 'Chơi game ngay →',

    // About / Contact / Privacy / Terms headings
    'About Block Puzzle': 'Giới thiệu Block Puzzle',
    'About Block Puzzle – Game Guides, Help and Contact': 'Giới thiệu Block Puzzle – Hướng dẫn, Trợ giúp và Liên hệ',
    'Game Origins': 'Nguồn gốc trò chơi',
    'Our Contributions': 'Đóng góp của chúng tôi',
    'Stuck on a level?': 'Bị kẹt ở một màn?',
    'Report a mistake or ask for help': 'Báo lỗi hoặc cần trợ giúp',
    'Credits and rights': 'Ghi nhận tác giả & bản quyền',
    'Contact Block Puzzle': 'Liên hệ Block Puzzle',
    'Contact Block Puzzle | Game Help and Corrections': 'Liên hệ Block Puzzle | Hỗ trợ & Sửa lỗi hướng dẫn',
    'Stuck on a puzzle?': 'Gặp khó ở một màn đố?',
    'Did the game stop loading?': 'Trò chơi không tải được?',
    'Found a mistake in a guide?': 'Phát hiện lỗi trong hướng dẫn?',
    'Comments, privacy and rights': 'Bình luận, quyền riêng tư và bản quyền',
    'What stays on your device?': 'Dữ liệu nào được lưu trên thiết bị của bạn?',
    'What does the website collect?': 'Trang web thu thập những gì?',
    'Likes, comments and shared links': 'Lượt thích, bình luận và liên kết chia sẻ',
    'Your analytics choice': 'Lựa chọn phân tích của bạn',
    'Advertising and your choices': 'Quảng cáo và lựa chọn của bạn',
    'Contact and data requests': 'Liên hệ và yêu cầu dữ liệu',
    'Third-party advertising cookies and web beacons': 'Cookie quảng cáo và web beacon của bên thứ ba',
    'Playing the game': 'Chơi trò chơi',
    'Fair use of the service': 'Sử dụng dịch vụ hợp lý',
    'Saves and availability': 'Lưu tiến trình và khả năng truy cập',
    'Game assets and credits': 'Tài nguyên trò chơi và ghi công',
    'Comments and privacy': 'Bình luận và quyền riêng tư',
    'Questions or rights concerns': 'Câu hỏi hoặc vấn đề bản quyền',
    'level walkthrough': 'hướng dẫn giải màn',
    'Level walkthrough': 'Hướng dẫn giải màn',

    // Blog headings & titles
    'Block Puzzle Friendly – 4 Wand Endings (2026)': 'Block Puzzle Friendly – 4 kết thúc đũa phép (2026)',
    'Block Puzzle Friendly – 4 Wand Endings (2026) | Block Puzzle': 'Block Puzzle Friendly – 4 kết thúc đũa phép (2026) | Block Puzzle',
    'Which ending did you get?': 'Bạn đã đạt được kết thúc nào?',
    'Magic Wand or scissors?': 'Đũa phép hay kéo?',
    'How to use the Magic Wand on Level 2': 'Cách dùng Đũa phép ở Màn 2',
    'Do wand cuts cost extra?': 'Dùng đũa phép có tốn thêm lượt không?',
    'Where else does the friendly wand work?': 'Đũa phép Friendly dùng được ở đâu khác?',
    'Block Puzzle Friendly questions': 'Câu hỏi về Block Puzzle Friendly',
    'Block Puzzle Torture Strategy (2026)': 'Chiến thuật Block Puzzle Torture (2026)',
    'Block Puzzle Torture Strategy (2026) | Block Puzzle': 'Chiến thuật Block Puzzle Torture (2026) | Block Puzzle',
    'Level 1: Which L gets the corner?': 'Màn 1: Khối chữ L nào đặt vào góc?',
    'Level 17: Read the right edge from the bottom': 'Màn 17: Quan sát cạnh phải từ dưới lên',
    'Level 27: Find the single square above the gap': 'Màn 27: Tìm ô đơn phía trên khoảng trống',
    'Level 30: Two cuts, opposite choices': 'Màn 30: Hai nhát cắt, hai hướng đối lập',
    'How to check your own board': 'Cách tự kiểm tra bàn cờ của bạn',
    'Questions from the tray': 'Câu hỏi khi xếp khay',
    'Top Block Puzzle Torture Solutions (2026)': 'Tổng hợp cách giải Block Puzzle Torture (2026)',
    'Top Block Puzzle Torture Solutions (2026) | Block Puzzle': 'Tổng hợp cách giải Block Puzzle Torture (2026) | Block Puzzle',
    'Main solutions for Levels 26–30': 'Lời giải chính cho các Màn 26–30',
    'Rescue solutions for Bin Levels 6–10': 'Lời giải Cứu hộ thùng rác Màn 6–10',
    'How to compare solutions across layouts': 'Cách so sánh lời giải giữa các bố cục',
    'Solutions FAQ': 'Câu hỏi thường gặp về lời giải',
    'The blue hook': 'Chiếc móc xanh dương',
    'A staircase for yellow': 'Bậc thang cho khối vàng',
    'The bottom edge': 'Cạnh đáy',
    'Two corners': 'Hai góc dưới',
    'Opposite sides': 'Hai phía đối diện',
    'The pink strip': 'Dải hồng',
    'Under the orange base': 'Dưới đế cam',
    'No scissors': 'Không cần kéo',
    'Keep the tiny square': 'Giữ ô vuông nhỏ',
    'The last two cells': 'Hai ô cuối cùng',
    'Enable visit analytics': 'Bật thống kê lượt truy cập',
    'Turn off visit analytics': 'Tắt thống kê lượt truy cập',
    'Analytics will be off on your next page load.': 'Thống kê sẽ được tắt ở lần tải trang tiếp theo.',
    'Analytics are allowed on future page loads.': 'Thống kê được cho phép ở các lần tải trang sau.',
    'This browser does not allow saving a preference.': 'Trình duyệt này không cho phép lưu tùy chọn.',
    'Your browser blocked saving this choice.': 'Trình duyệt đã chặn lưu lựa chọn này.'
  };

  // Exact plain-text & innerHTML paragraph translations
  var BLOCK_VI = {
    // About
    'Block Puzzle is an independent site for people who play Block Puzzle Torture. You can <a href="/">play in your browser</a> or check a single move without signing up.': 'Block Puzzle là trang web độc lập dành cho người chơi Block Puzzle Torture. Bạn có thể <a href="/">chơi trực tiếp trên trình duyệt</a> hoặc tra cứu nhanh một nước đi mà không cần đăng ký.',
    '<a href="https://x.com/aaffffffffff123" target="_blank" rel="noopener">@aaffffffffff123</a> created the original game <a href="https://aaffffffffff123-lang.github.io/block-puzzle/" target="_blank" rel="noopener">Block Puzzle</a>. We host an adapted version here.': '<a href="https://x.com/aaffffffffff123" target="_blank" rel="noopener">@aaffffffffff123</a> là tác giả trò chơi gốc <a href="https://aaffffffffff123-lang.github.io/block-puzzle/" target="_blank" rel="noopener">Block Puzzle</a>. Chúng tôi lưu trữ và vận hành phiên bản chuyển thể tại đây.',
    'We wrote step-by-step guides for <a href="/block-puzzle-torture-walkthrough">Levels 1–30</a> of the main game and <a href="/block-puzzle-torture-bin">Bin Rescue rounds 1–10</a>. Our <a href="/blog/block-puzzle-torture-strategy">four board diagrams</a> show how to spot the shape you need before you make a cut.': 'Chúng tôi biên soạn hướng dẫn từng bước cho <a href="/block-puzzle-torture-walkthrough">Màn 1–30</a> của chế độ chính và <a href="/block-puzzle-torture-bin">Cứu hộ thùng rác Màn 1–10</a>. <a href="/blog/block-puzzle-torture-strategy">Bốn sơ đồ bàn cờ</a> giúp bạn nhận ra hình khối cần thiết trước khi cắt.',
    'We built a <a href="/block-puzzle-torture-cut">cut practice tool</a> so you can try a move without spending a cut in your game. We also adapted the controls for phones, added a leaderboard and made share cards you can save after a win.': 'Chúng tôi xây dựng <a href="/block-puzzle-torture-cut">công cụ luyện cắt</a> để bạn thử nhát cắt mà không tốn lượt cắt trong game. Chúng tôi cũng tối ưu điều khiển cho điện thoại, bổ sung bảng xếp hạng và thẻ chia sẻ sau mỗi màn thắng.',
    'Alongside Classic play, you can unlock <a href="/utopia">Utopia Mode</a> at Classic Level 3 to reshape the wooden tray with a hammer on separate levels, use the star-tipped magic wand in <a href="/friendly">Friendly Mode</a> from Level 2 (sharing cuts with scissors), or jump into the three-level Daily Challenge right from Level 1.': 'Bên cạnh chế độ Cổ điển, bạn có thể mở khóa <a href="/utopia">Chế độ Utopia</a> ở Màn 3 Cổ điển để dùng búa tái tạo khay gỗ ở các màn riêng, dùng đũa phép đầu sao trong <a href="/friendly">Chế độ Friendly</a> từ Màn 2 (dùng chung lượt với kéo), hoặc tham gia Thử thách hằng ngày gồm 3 màn ngay từ Màn 1.',
    'If your tray looks full but the level won’t end, check the counter. At 16/16, move the spare pieces into the bin. If a square is still empty, compare your board with the <a href="/block-puzzle-torture-walkthrough">level walkthroughs</a> before using a cut.': 'Nếu khay trông đã đầy nhưng màn chưa kết thúc, hãy kiểm tra bộ đếm. Khi đạt 16/16, hãy kéo các mảnh thừa vào thùng rác. Nếu vẫn còn ô trống, hãy đối chiếu bàn cờ với <a href="/block-puzzle-torture-walkthrough">hướng dẫn giải màn</a> trước khi dùng kéo.',
    'If your starting board looks different, <a href="/contact">send us your level number and a picture of the tray</a>. You can also ask other players for a hint in the comments below the game.': 'Nếu bàn cờ ban đầu của bạn khác với hướng dẫn, hãy <a href="/contact">gửi cho chúng tôi số màn và ảnh chụp khay cờ</a>. Bạn cũng có thể hỏi gợi ý từ người chơi khác ở phần bình luận bên dưới trò chơi.',
    'Email <a href="mailto:thy27hsh@gmail.com">thy27hsh@gmail.com</a> with the level number, the piece color and what happened. For a loading problem, include your browser and device. Please crop personal details out of screenshots.': 'Gửi email tới <a href="mailto:thy27hsh@gmail.com">thy27hsh@gmail.com</a> kèm số màn, màu khối và mô tả sự cố. Nếu gặp lỗi tải trang, hãy ghi rõ trình duyệt và thiết bị bạn đang dùng. Vui lòng cắt bỏ thông tin cá nhân khỏi ảnh chụp màn hình.',
    'Your progress is saved in the browser you played in. We can help troubleshoot, but we can’t recover a save after you clear the site’s data. See our <a href="/privacy-policy">privacy policy</a> for details.': 'Tiến trình của bạn được lưu trong trình duyệt bạn đã chơi. Chúng tôi có thể hỗ trợ kiểm tra sự cố, nhưng không thể khôi phục bản lưu sau khi bạn xóa dữ liệu trang web. Xem <a href="/privacy-policy">chính sách bảo mật</a> để biết chi tiết.',
    'See our <a href="/terms-of-service">Terms of Service</a> for details about the game materials. For a rights concern, email us the page link, a description of the material and a way to reach you.': 'Xem <a href="/terms-of-service">Điều khoản dịch vụ</a> để biết thông tin về tài nguyên trò chơi. Nếu có vấn đề về bản quyền, hãy gửi email kèm đường dẫn trang, mô tả nội dung và thông tin liên hệ của bạn.',

    // Contact
    'Write to <a href="mailto:thy27hsh@gmail.com">thy27hsh@gmail.com</a> for help with the browser game or guides on this site. Block Puzzle hosts an adapted version of the game. See <a href="/about">About Block Puzzle</a> for the original creator and our contributions.': 'Hãy gửi thư tới <a href="mailto:thy27hsh@gmail.com">thy27hsh@gmail.com</a> để được hỗ trợ về trò chơi trên trình duyệt hoặc các bài hướng dẫn trên trang. Block Puzzle lưu trữ phiên bản chuyển thể của trò chơi. Xem <a href="/about">Giới thiệu Block Puzzle</a> để biết tác giả gốc và phần đóng góp của chúng tôi.',
    'Tell us whether you are playing the main game or Bin Rescue, the level number, the color of the piece and the last move you made. If the board looks different from a guide, include a cropped picture of your starting tray. You can also try the <a href="/blog/block-puzzle-torture-strategy">board reading guide</a> or <a href="/block-puzzle-torture-cut">practice a cut</a> without changing your save.': 'Hãy cho chúng tôi biết bạn đang chơi chế độ chính hay Cứu hộ thùng rác, số màn, màu khối và nước đi gần nhất. Nếu bàn cờ khác hướng dẫn, hãy đính kèm ảnh cắt gọn khay ban đầu. Bạn cũng có thể xem <a href="/blog/block-puzzle-torture-strategy">hướng dẫn đọc bàn cờ</a> hoặc <a href="/block-puzzle-torture-cut">luyện cắt thử</a> mà không ảnh hưởng bản lưu.',
    'Include your device, browser and what you see after pressing Play. Mention whether the issue happens every time. Keep your site data intact while troubleshooting. Clearing it can erase progress, and we cannot restore a deleted local save.': 'Hãy nêu rõ thiết bị, trình duyệt và màn hình bạn thấy sau khi bấm Chơi. Cho biết lỗi có xảy ra mỗi lần mở hay không. Giữ nguyên dữ liệu trang web trong lúc kiểm tra, vì xóa dữ liệu có thể làm mất tiến trình cục bộ mà chúng tôi không thể khôi phục.',
    'Send the page link, step number and what happened instead. For example, “Main game, Level 17, last tap at F5. The piece leaves G1 empty.” A specific square makes it easier for us to replay your move.': 'Gửi đường dẫn trang, số thứ tự bước và kết quả thực tế bạn gặp phải. Ví dụ: “Chế độ chính, Màn 17, chạm cuối ở F5. Khối làm trống ô G1.” Nêu rõ tọa độ ô giúp chúng tôi tái hiện nước đi chính xác hơn.',
    'To flag a comment, send its page and approximate posting time. For a <a href="/privacy-policy">data request</a>, describe the information and the action you are requesting. For a <a href="/terms-of-service">rights concern</a>, identify the work, the page where it appears and how we can reach you.': 'Để báo cáo bình luận, hãy gửi đường dẫn trang và thời điểm đăng ước lượng. Với <a href="/privacy-policy">yêu cầu về dữ liệu</a>, hãy mô tả thông tin và thao tác bạn muốn thực hiện. Với <a href="/terms-of-service">vấn đề bản quyền</a>, hãy nêu rõ tác phẩm, trang xuất hiện và cách liên hệ với bạn.',
    'Crop out personal details. Please do not send passwords, payment information or a full copy of your browser storage. We reply by email when a response is needed. Response times vary.': 'Vui lòng cắt bỏ thông tin cá nhân. Không gửi mật khẩu, thông tin thanh toán hay bản sao toàn bộ dữ liệu trình duyệt. Chúng tôi sẽ phản hồi qua email khi cần thiết; thời gian phản hồi có thể khác nhau.',

    // Privacy Policy
    'You can play Block Puzzle Torture at Block Puzzle without creating an account, entering your name or giving us a payment method. The game saves progress in your browser. The website also measures visits and performance.': 'Bạn có thể chơi Block Puzzle Torture tại Block Puzzle mà không cần tạo tài khoản, nhập tên hay cung cấp phương thức thanh toán. Trò chơi lưu tiến trình ngay trong trình duyệt của bạn. Trang web cũng đo lường lượt truy cập và hiệu năng.',
    'The game uses local storage and IndexedDB, two types of browser storage, to remember completed levels, your tower, sound and language preferences, and details such as the pieces in the bin. The game can read and write this data while it loads, even before you press Play.': 'Trò chơi dùng localStorage và IndexedDB — hai loại bộ nhớ của trình duyệt — để ghi nhớ các màn đã vượt qua, tháp điểm, tùy chọn âm thanh và ngôn ngữ, cùng chi tiết như các mảnh trong thùng rác. Trò chơi có thể đọc và ghi dữ liệu này trong lúc tải, ngay cả trước khi bạn bấm Chơi.',
    'These saves belong to the browser and device you used to play. They can persist between visits until you or your browser clears them. Clearing site data for block-puzzle.onlinevn.workers.dev removes those saves and may reset your preferences. We have no account backup from which to restore them.': 'Bản lưu thuộc về trình duyệt và thiết bị bạn dùng để chơi, được giữ lại qua các lần truy cập cho đến khi bạn hoặc trình duyệt xóa đi. Xóa dữ liệu trang web của block-puzzle.onlinevn.workers.dev sẽ xóa bản lưu và có thể đặt lại tùy chọn của bạn; chúng tôi không có bản sao lưu tài khoản ngoài để khôi phục nếu bạn chưa đồng bộ.',
    'Our hosting and security provider, Cloudflare, handles network information such as your IP address, browser information, requested URL and time of access to deliver the site and prevent abuse. Cloudflare also measures page load times. See <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy</a> for its data practices.': 'Nhà cung cấp hạ tầng và bảo mật của chúng tôi là Cloudflare xử lý thông tin mạng như địa chỉ IP, thông tin trình duyệt, URL yêu cầu và thời gian truy cập để phân phối trang và ngăn chặn lạm dụng. Cloudflare cũng đo thời gian tải trang. Xem <a href="https://www.cloudflare.com/privacypolicy/">chính sách quyền riêng tư của Cloudflare</a> để biết chi tiết.',
    'We use PVUV and Google Analytics 4 (GA4) to understand visits, traffic sources and how the site performs. First-party cookies and browser storage can assign a visitor and session identifier, so we can distinguish a new visit from a returning visit. Visit data can include the page address, referring site, browser, device type and timestamps. We use these measurements to improve the game website.': 'Chúng tôi sử dụng PVUV và Google Analytics 4 (GA4) để thống kê lượt truy cập, nguồn truy cập và hiệu năng trang web. Cookie bên thứ nhất và bộ nhớ trình duyệt có thể gán mã định danh khách truy cập và phiên để phân biệt lượt mới và lượt quay lại. Dữ liệu có thể gồm địa chỉ trang, trang giới thiệu, trình duyệt, loại thiết bị và mốc thời gian nhằm cải thiện chất lượng trang web.',
    'Google Tag Manager loads GA4. Google receives information about the pages you visit and how you interact with them, such as scrolling and following outbound links. GA4 may use first-party cookies to recognize a browser across visits. Learn <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from sites that use its services</a>.': 'Google Tag Manager tải GA4. Google nhận thông tin về các trang bạn xem và cách bạn tương tác như cuộn trang hoặc bấm liên kết ngoài. GA4 có thể dùng cookie bên thứ nhất để nhận diện trình duyệt giữa các lần truy cập. Tìm hiểu <a href="https://policies.google.com/technologies/partner-sites">cách Google sử dụng dữ liệu từ các trang dùng dịch vụ của họ</a>.',
    'Likes are counted on this site. If you post a comment or reply, its text, display name and posting time can be seen by other visitors. Leave out email addresses and other personal details. To request removal, email us with the comment and the approximate date you posted it.': 'Lượt thích được thống kê trên trang này. Nếu bạn đăng bình luận hoặc trả lời, nội dung, tên hiển thị và thời gian đăng sẽ hiển thị với người khác. Không ghi địa chỉ email hoặc thông tin cá nhân nhạy cảm. Để yêu cầu gỡ bỏ, hãy gửi email kèm nội dung bình luận và ngày đăng ước lượng.',
    'Game cards are created on your device. The shared link or QR code includes a campaign tag to tell us how visitors arrived, such as from a copied link or a scanned card. This tag does not contain the player’s name or a personal identifier.': 'Thẻ chia sẻ kết quả được tạo ngay trên thiết bị của bạn. Liên kết chia sẻ hoặc mã QR có gắn thẻ chiến dịch để biết nguồn truy cập (như sao chép liên kết hay quét thẻ), không chứa tên hay thông tin định danh cá nhân.',
    'You can turn off both PVUV and Google Analytics for future page loads in this browser. This saves a preference on your device. It does not stop the network requests needed to serve the site, Cloudflare performance measurements or remove earlier records.': 'Bạn có thể tắt cả PVUV và Google Analytics cho các lần tải trang sau trên trình duyệt này. Tùy chọn được lưu trên thiết bị của bạn; thao tác này không chặn các yêu cầu mạng cần thiết để phân phối trang, phép đo của Cloudflare hay xóa dữ liệu trước đó.',
    'You can also block cookies or clear site data through your browser settings. Clearing all site data removes the analytics preference along with game saves.': 'Bạn cũng có thể chặn cookie hoặc xóa dữ liệu trang web trong cài đặt trình duyệt. Lưu ý việc xóa toàn bộ dữ liệu trang web sẽ xóa cả tùy chọn phân tích lẫn bản lưu trò chơi.',
    'Block Puzzle uses Google AdSense to serve ads. Google and other advertising partners may use cookies, IP addresses and device identifiers to deliver and measure ads, prevent fraud and, where permitted, personalize ads based on visits to this and other websites.': 'Block Puzzle sử dụng Google AdSense để hiển thị quảng cáo. Google và các đối tác quảng cáo có thể dùng cookie, địa chỉ IP và mã thiết bị để phân phối, đo lường quảng cáo, chống gian lận và cá nhân hóa quảng cáo khi được phép.',
    'The analytics setting above only controls analytics. You can manage personalized ads in <a href="https://myadcenter.google.com/">Google My Ad Center</a> and opt out with participating providers at <a href="https://optout.aboutads.info/">YourAdChoices</a>. Learn <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>.': 'Tùy chọn phân tích ở trên chỉ áp dụng cho số liệu thống kê. Bạn có thể quản lý quảng cáo cá nhân hóa tại <a href="https://myadcenter.google.com/">Google My Ad Center</a> hoặc từ chối với các đơn vị tham gia tại <a href="https://optout.aboutads.info/">YourAdChoices</a>. Tìm hiểu <a href="https://policies.google.com/technologies/partner-sites">cách Google sử dụng thông tin từ các trang đối tác</a>.',
    'If you email us, we receive your email address and anything you send. We use that information to respond and handle your request. Please avoid sending sensitive personal details. If you believe a child has shared personal information with us, contact us so we can review and address it.': 'Nếu bạn gửi email cho chúng tôi, chúng tôi sẽ nhận địa chỉ email và nội dung bạn gửi để phản hồi và xử lý yêu cầu. Vui lòng tránh gửi thông tin cá nhân nhạy cảm. Nếu bạn cho rằng trẻ em đã gửi thông tin cá nhân cho chúng tôi, hãy liên hệ để chúng tôi xem xét và xử lý.',
    'You can ask about access, correction, deletion or objection by emailing <a href="mailto:thy27hsh@gmail.com">thy27hsh@gmail.com</a>. Tell us which page and approximate date your request concerns. We may need additional information to locate the relevant record. Your rights depend on where you live.': 'Bạn có thể yêu cầu xem, chỉnh sửa, xóa hoặc phản đối xử lý dữ liệu qua email <a href="mailto:thy27hsh@gmail.com">thy27hsh@gmail.com</a>. Hãy nêu rõ trang và khoảng thời gian liên quan đến yêu cầu của bạn; quyền cụ thể tùy thuộc vào quy định nơi bạn sinh sống.',
    'External sites linked from the game have their own policies. If we change this policy, we will update the date on this page.': 'Các trang web bên ngoài được liên kết từ trò chơi có chính sách riêng. Nếu thay đổi chính sách này, chúng tôi sẽ cập nhật ngày hiệu lực trên trang.',
    'Block Puzzle includes Google AdSense code. Loading this code can send Google your IP address, browser information and the address of the page you visited, even when no ad appears.': 'Block Puzzle có tích hợp mã Google AdSense. Việc tải mã này có thể gửi cho Google địa chỉ IP, thông tin trình duyệt và địa chỉ trang bạn đã truy cập, kể cả khi không có quảng cáo nào hiển thị.',
    'When ads are served, third-party vendors, including Google, use cookies to serve ads based on previous visits to this site or other websites, subject to your choices and applicable consent requirements. Google and its advertising partners may place and read cookies in your browser and use web beacons, IP addresses and other identifiers to deliver ads, measure views and clicks, limit repetition and detect invalid traffic. Where permitted, Google’s advertising cookies allow Google and its partners to personalize ads based on those visits.': 'Khi quảng cáo được phân phối, các nhà cung cấp bên thứ ba bao gồm Google sẽ dùng cookie dựa trên các lần truy cập trước đó, tùy theo lựa chọn và quy định đồng ý áp dụng. Google và đối tác có thể dùng cookie, web beacon, địa chỉ IP và mã định danh để hiển thị quảng cáo, đo lượt xem/nhấp, giới hạn tần suất và phát hiện lưu lượng không hợp lệ.',
    'If we display a consent message, use its options to accept, decline or manage your choices. Where available, reopen the privacy settings link on this site to change or withdraw consent. You can also manage personalization in <a href="https://myadcenter.google.com/">My Ad Center</a> or opt out for participating companies at <a href="https://optout.aboutads.info/">YourAdChoices</a>. Turning off analytics here does not change your advertising choices. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses partner site data</a> or <a href="/contact">contact us</a> with questions.': 'Nếu trang hiển thị hộp thoại xin phép, bạn có thể dùng các tùy chọn trong đó để chấp nhận, từ chối hoặc quản lý lựa chọn. Bạn cũng có thể mở lại liên kết cài đặt quyền riêng tư hoặc quản lý quảng cáo tại <a href="https://myadcenter.google.com/">My Ad Center</a> và <a href="https://optout.aboutads.info/">YourAdChoices</a>. Xem <a href="https://policies.google.com/technologies/partner-sites">cách Google dùng dữ liệu đối tác</a> hoặc <a href="/contact">liên hệ với chúng tôi</a> nếu có thắc mắc.',

    // Terms of Service
    'These terms apply to the Block Puzzle website and the Block Puzzle Torture game at block-puzzle.onlinevn.workers.dev. By using the site, you agree to these terms. If you disagree, please stop using the site.': 'Các điều khoản này áp dụng cho trang web Block Puzzle và trò chơi Block Puzzle Torture tại block-puzzle.onlinevn.workers.dev. Khi sử dụng trang web, bạn đồng ý với các điều khoản này; nếu không đồng ý, vui lòng ngừng sử dụng.',
    'Block Puzzle offers free browser play. You can use the site for personal entertainment and share a link to the game. You need JavaScript and a browser that supports WebGL. The game includes cartoon reactions, cutting effects and sound. You can mute the sound from the game controls.': 'Block Puzzle cho phép chơi miễn phí trên trình duyệt để giải trí cá nhân và chia sẻ liên kết trò chơi. Thiết bị cần bật JavaScript và trình duyệt hỗ trợ WebGL. Trò chơi có hiệu ứng biểu cảm hoạt hình, hiệu ứng cắt khối và âm thanh (có thể tắt tiếng trong mục điều khiển).',
    'Please avoid interfering with other visitors, sending traffic that disrupts the service, bypassing access controls or using the site for unlawful activity. We may limit access when necessary to protect the site and its visitors.': 'Vui lòng không gây cản trở người chơi khác, gửi lưu lượng làm gián đoạn dịch vụ, vượt qua kiểm soát truy cập hoặc sử dụng trang cho mục đích trái pháp luật. Chúng tôi có thể giới hạn truy cập khi cần để bảo vệ trang web và người dùng.',
    'Progress is stored in your browser. Switching browsers, using private browsing or deleting site data may leave you without your previous progress. We cannot recover a deleted local save. We may update the game or interrupt service for maintenance. Availability and compatibility can vary by device.': 'Tiến trình được lưu trong trình duyệt của bạn. Đổi trình duyệt, dùng chế độ ẩn danh hoặc xóa dữ liệu trang web có thể làm mất tiến trình trước đó và chúng tôi không thể khôi phục bản lưu cục bộ đã xóa. Chúng tôi có thể cập nhật trò chơi hoặc bảo trì định kỳ; độ tương thích có thể khác nhau tùy thiết bị.',
    '<a href="https://x.com/aaffffffffff123" target="_blank" rel="noopener">@aaffffffffff123</a> created the original game <a href="https://aaffffffffff123-lang.github.io/block-puzzle/" target="_blank" rel="noopener">Block Puzzle</a>. Block Puzzle hosts an adapted version. View the <a href="https://github.com/aaffffffffff123-lang/block-puzzle">original project on GitHub</a>.': '<a href="https://x.com/aaffffffffff123" target="_blank" rel="noopener">@aaffffffffff123</a> là tác giả trò chơi gốc <a href="https://aaffffffffff123-lang.github.io/block-puzzle/" target="_blank" rel="noopener">Block Puzzle</a>. Trang web này vận hành phiên bản chuyển thể. Xem <a href="https://github.com/aaffffffffff123-lang/block-puzzle">dự án gốc trên GitHub</a>.',
    'Game code, artwork, names and audio remain subject to the rights of their respective owners. Playing here does not grant permission to republish or sell those materials. Any separate licenses that apply to individual components remain in effect.': 'Mã nguồn, hình ảnh, tên gọi và âm thanh trò chơi vẫn thuộc bản quyền của các chủ sở hữu tương ứng. Việc chơi tại đây không cấp quyền xuất bản lại hay mua bán các tài nguyên đó; các giấy phép riêng của từng thành phần vẫn giữ nguyên hiệu lực.',
    'The game uses Three.js under the MIT License and piano samples from Salamander Grand Piano V3 by Alexander Holm under <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. The website uses Fredoka under the SIL Open Font License.': 'Trò chơi sử dụng Three.js theo giấy phép MIT License và bộ mẫu đàn piano từ Salamander Grand Piano V3 của Alexander Holm theo giấy phép <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Trang web dùng phông chữ Fredoka theo SIL Open Font License.',
    'Post only content you have the right to share. Keep comments and replies relevant and respectful. We may remove spam, abusive messages and personal information. Please report a problem using the address below.': 'Chỉ đăng tải nội dung mà bạn có quyền chia sẻ, giữ bình luận đúng chủ đề và lịch sự. Chúng tôi có thể xóa thư rác, nội dung xúc phạm và thông tin cá nhân. Vui lòng báo cáo sự cố qua địa chỉ bên dưới.',
    'Read our <a href="/privacy-policy">Privacy Policy</a> for details about local saves, analytics and your choices on Block Puzzle.': 'Đọc <a href="/privacy-policy">Chính sách bảo mật</a> để biết chi tiết về lưu tiến trình cục bộ, số liệu phân tích và các lựa chọn của bạn trên Block Puzzle.',
    'Contact <a href="mailto:thy27hsh@gmail.com">thy27hsh@gmail.com</a> about these terms or to report a rights concern. Include the page URL, the material in question and a way to reach you. We may update these terms as the service changes. The date above identifies the current version. These terms do not limit rights that cannot be waived under applicable law.': 'Liên hệ <a href="mailto:thy27hsh@gmail.com">thy27hsh@gmail.com</a> về các điều khoản này hoặc khi có vấn đề bản quyền, kèm URL trang, mô tả nội dung và cách liên hệ. Chúng tôi có thể cập nhật điều khoản khi dịch vụ thay đổi; ngày ở trên đánh dấu phiên bản hiện hành.',

    // Blog: Friendly
    'Block Puzzle is a browser puzzle game where a block can high-five its other half. <a href="/friendly">Play Block Puzzle Friendly</a> and try the star-tipped Magic Wand on Level 2. You might even meet a tiny third character.': 'Block Puzzle là trò chơi xếp khối trên trình duyệt nơi một mảnh ghép có thể đập tay với nửa kia của mình. Hãy <a href="/friendly">chơi Block Puzzle Friendly</a> và thử Đũa phép đầu sao ở Màn 2 — bạn còn có thể bắt gặp một nhân vật tí hon thứ ba.',
    'Sprout': 'Nảy mầm',
    'Hug': 'Ôm nhau',
    'High five': 'Đập tay',
    'Swap': 'Đổi chỗ',
    'Wait, where did the third one go?': 'Khoan đã, bạn nhỏ thứ ba đâu rồi?',
    'A yellow ball with two leaves bounces up between the halves. Watch the eyes. Both blocks look down at their little visitor. By the time you can move again, the sprout has gone. The Magic Wand leaves you with exactly two pieces.': 'Một quả bóng vàng có hai chiếc lá nảy lên giữa hai nửa khối. Hãy nhìn đôi mắt — cả hai nửa cùng ngoái nhìn vị khách nhỏ bé. Đến lúc bạn có thể đi tiếp thì mầm cây biến mất, để lại đúng hai mảnh ghép cho bạn.',
    'The hug that almost fixes it': 'Cái ôm tưởng như liền lại',
    'The smaller piece leans in, the bigger one closes its eyes and a pink heart floats up. For a second the two look stuck together again. You can still pick them up separately after this friendly split.': 'Mảnh nhỏ nghiêng sát vào, mảnh lớn khép mắt và một trái tim hồng bay lên. Trong thoáng chốc trông cả hai như dính liền trở lại, nhưng bạn vẫn nhấc từng mảnh riêng sau cú tách thân thiện này.',
    'A high five in midair': 'Cú đập tay giữa không trung',
    'Look at the little hands nearest the gap. The blocks pull back, meet with a flash of stars and spring apart. Turn the sound on before the wand cut and listen for the second voice answering the first.': 'Hãy nhìn những bàn tay nhỏ ở sát khe cắt. Hai khối lùi lấy đà, chạm nhau giữa ánh sao lấp lánh rồi bật tách ra. Bật âm thanh trước khi vung đũa phép để nghe tiếng đáp lại đầy vui nhộn.',
    'Follow the smaller piece': 'Theo dõi mảnh nhỏ hơn',
    'The pair turn upside down and trade sides, trailing pink and blue. This is the Magic Wand ending most likely to fool you on Level 2. Follow the five squares you need, even when they fly across the tray.': 'Cặp khối lộn ngược và đổi chỗ cho nhau cùng vệt sáng hồng xanh. Đây là kiểu tách dễ khiến bạn nhầm nhất ở Màn 2 — hãy chú ý theo dõi đúng 5 ô vuông bạn cần ngay cả khi chúng bay sang phía bên kia.',
    'Four frames from the same orange block. Tap a name to compare them. The percentages show the odds of each ending in the full animation.': 'Bốn khoảnh khắc của cùng một khối màu cam. Chạm tên để so sánh. Phần trăm biểu thị xác suất xuất hiện của từng hiệu ứng.',
    'Orange has eight squares and the gap has five. Ever tried squeezing all eight into that space just to spare the block? With the scissors selected, you might hear a sharp snip or watch the block get pulled apart in tears. Pick the star for a friendly split. The same orange block gets a new friend halfway through the cut.': 'Khối cam có 8 ô còn khe trống chỉ có 5 ô. Nếu chọn kéo, bạn sẽ nghe tiếng cắt gọn cùng cảnh khối bị tách đôi đầy kịch tính. Hãy chọn ngôi sao để có một cú tách thân thiện — chính khối cam đó sẽ có thêm người bạn mới ngay giữa nhát cắt.',
    'The Magic Wand’s gold star skims the wood and leaves a row of sparks. The orange block scrunches up its face. Then a second face opens its eyes near the bottom. The two sides pull away slowly, with a shiny strand stretching between them like warm toffee.': 'Ngôi sao vàng của Đũa phép lướt qua mặt gỗ để lại dải tia sáng lấp lánh. Khối cam nhăn mặt lại, rồi một khuôn mặt thứ hai mở mắt ở phần dưới. Hai nửa từ từ tách ra với sợi tơ óng ánh kéo dài ở giữa như kẹo mạch nha.',
    'One wand cut. Watch the bottom half grow its own face.': 'Một nhát đũa phép. Xem nửa dưới mọc thêm khuôn mặt riêng.',
    'Our favorite detail in the friendly animation is the sound. Listen for a little call and an answering cheer as the two halves stretch. You can usually hear the pair before you can tell which of the four wand endings is coming.': 'Chi tiết thú vị nhất trong hiệu ứng Friendly là âm thanh: tiếng gọi nhỏ rồi tiếng reo đáp lại khi hai nửa kéo giãn ra, báo hiệu trước một trong bốn kết thúc bất ngờ.',
    'Level 1 has no cuts. On Level 2, look along the bottom of the board. The small <strong>Friendly</strong> label appears briefly the first time the wand is available. If it disappears while you’re reading the instructions, the star stays put.': 'Màn 1 chưa có lượt cắt. Sang Màn 2, nhìn xuống cạnh dưới bàn cờ. Nhãn <strong>Friendly</strong> nhỏ sẽ hiện thoáng qua trong lần đầu mở khóa đũa phép, nhưng biểu tượng ngôi sao vẫn luôn ở đó để bạn chọn.',
    '<strong>Pick the star, then orange.</strong> Tap the Magic Wand and select the tall orange block. It moves into the cutting area. Count three rows down from the top, including the narrow square that sticks up.': '<strong>Chọn ngôi sao, rồi chạm khối cam.</strong> Bấm Đũa phép và chọn khối cam cao để đưa vào vùng cắt. Đếm từ trên xuống 3 hàng, tính cả ô nhô nhỏ trên cùng.',
    '<strong>Swipe across the dotted line.</strong> Start just outside one edge below row three and move across to the other edge. The wand cut gives you a five-square top piece and a three-square bottom piece. Keep the larger one.': '<strong>Vuốt ngang qua đường nét đứt.</strong> Bắt đầu từ mép ngoài ngay dưới hàng 3 và vuốt thẳng sang mép bên kia. Đũa phép tách ra mảnh trên 5 ô và mảnh dưới 3 ô — hãy giữ phần lớn hơn.',
    '<strong>Build the right side first.</strong> Put lime at C3 and pink at B1. Read columns from left to right and rows from the top. Those two blocks cover 11 of the 16 squares.': '<strong>Xếp bên phải trước.</strong> Đặt khối xanh lá ở C3 và khối hồng ở B1 (cột từ trái sang phải, hàng từ trên xuống). Hai khối này lấp đầy 11 trên 16 ô.',
    '<strong>Finish at A3.</strong> Tap the five-square orange piece, then A3. At 16/16, look below the tray. Move the three leftover pieces into the bin to finish the level.': '<strong>Hoàn tất ở A3.</strong> Chạm mảnh cam 5 ô rồi chạm A3. Khi đạt 16/16, kéo 3 mảnh thừa bên dưới khay vào thùng rác để qua màn.',
    'Both orange pieces smile after a friendly cut. That makes the face a poor clue for which half to keep. Count the gap instead. If yours is a different shape, compare the <a href="/block-puzzle-torture-walkthrough/level-2">Level 2 board</a> or rehearse the line in <a href="/block-puzzle-torture-cut#level-2">Cut practice</a> before spending a move.': 'Cả hai mảnh cam đều cười sau khi tách thân thiện nên biểu cảm không giúp phân biệt nửa nào cần giữ. Hãy đếm ô trống trên khay, đối chiếu <a href="/block-puzzle-torture-walkthrough/level-2">bàn cờ Màn 2</a> hoặc tập trong <a href="/block-puzzle-torture-cut#level-2">Luyện cắt</a> trước khi cắt thật.',
    'On Level 2, the scissors show 1 and the Magic Wand shows 1. Try tapping the wand, switching to the scissors and switching back before you swipe. You still have one cut. Finish a wand cut and both counters drop to zero.': 'Ở Màn 2, kéo và Đũa phép đều hiện số 1 vì dùng chung một lượt cắt. Bạn có thể chuyển qua lại giữa hai công cụ trước khi vuốt, và khi cắt xong thì cả hai bộ đếm đều về 0.',
    'On <a href="/block-puzzle-torture-walkthrough/level-13">Level 13</a>, you can see the difference more clearly. The board allows two cuts. You need the lower six squares of yellow and the left five squares of coral. You can make two friendly cuts, or use the Magic Wand on yellow and scissors on coral. Either way, the same shapes fit the same gaps.': 'Ở <a href="/block-puzzle-torture-walkthrough/level-13">Màn 13</a> có 2 lượt cắt: bạn cần 6 ô dưới của khối vàng và 5 ô trái của khối đỏ san hô. Bạn có thể dùng Đũa phép cho cả hai, hoặc kết hợp Đũa phép và kéo — hình dạng tách ra vẫn hoàn toàn giống nhau.',
    '<strong>Try this before your next swipe.</strong> Cover the faces with a finger and trace the edge of the empty space. The <a href="/blog/block-puzzle-torture-strategy">gap-reading guide</a> shows how to spot an earlier mistake before you use your last cut.': '<strong>Mẹo trước khi vuốt:</strong> Lấy tay che khuôn mặt trên khối và dò theo viền khoảng trống. <a href="/blog/block-puzzle-torture-strategy">Hướng dẫn đọc khe trống</a> sẽ giúp bạn phát hiện nước đặt nhầm trước khi dùng lượt cắt cuối.',
    'Look for the star on regular levels and in <a href="/block-puzzle-torture-bin">Bin Rescue</a> puzzles that allow a cut. The first rescue board uses whole blocks, so you can open the bin and see no wand at all. Try the Magic Wand on the purple staircase in the 7×7 version of <a href="/block-puzzle-torture-bin/level-2">Bin 2</a>.': 'Biểu tượng ngôi sao xuất hiện ở các màn thường và màn <a href="/block-puzzle-torture-bin">Cứu hộ thùng rác</a> có cho phép cắt. Màn cứu hộ 1 chỉ dùng khối nguyên nên không có đũa phép; bạn có thể thử Đũa phép với khối bậc thang tím ở bản 7×7 của <a href="/block-puzzle-torture-bin/level-2">Thùng rác 2</a>.',
    'In Daily Challenge, the Magic Wand sits out. Return to a regular board with a cut left to try a friendly split.': 'Trong Thử thách hằng ngày không có Đũa phép. Hãy quay lại màn thường còn lượt cắt để dùng chế độ tách thân thiện.',
    'Is Block Puzzle Friendly a different game?': 'Block Puzzle Friendly có phải là trò chơi khác không?',
    'Here on Block Puzzle, “Friendly” points to the Magic Wand in Block Puzzle Torture. Open your usual game and choose the star beside the scissors when a cut is available. Your current level stays the same.': 'Trên Block Puzzle, “Friendly” chính là chế độ Đũa phép trong Block Puzzle Torture. Bạn cứ chơi màn hiện tại và bấm biểu tượng ngôi sao cạnh cây kéo khi có lượt cắt; tiến trình màn chơi được giữ nguyên.',
    'Can I play without seeing the scissors cut?': 'Tôi có thể chơi mà không cần xem cảnh kéo cắt không?',
    'Yes, you can use the Magic Wand for a gentle split on an eligible board. You’ll see a stretchy strand and two smiling faces. The wand changes that cut only. Spare blocks still go in the bin, and Daily Challenge still uses scissors.': 'Có, bạn có thể dùng Đũa phép để tách khối nhẹ nhàng với sợi tơ kéo giãn và hai khuôn mặt tươi cười. Đũa phép chỉ thay đổi hiệu ứng của lượt cắt đó; mảnh thừa vẫn bỏ vào thùng rác và Thử thách hằng ngày vẫn dùng kéo.',
    'Can I make the little sprout appear?': 'Làm sao để mầm cây nhỏ xuất hiện?',
    'Each full Magic Wand animation has a 10% chance of the sprout ending. Ten wand cuts can give you no sprouts at all, or several. The direction of your swipe doesn’t select the ending.': 'Mỗi lần dùng Đũa phép đầy đủ hiệu ứng có 10% xác suất ra kết thúc mầm cây. Hướng vuốt không ảnh hưởng đến kiểu kết thúc xuất hiện.',
    'Why did my wand cut finish so quickly?': 'Tại sao hiệu ứng đũa phép của tôi chạy rất nhanh?',
    'Block Puzzle checks your device’s Reduce Motion preference. With that setting on, you get a short bounce instead of the full Magic Wand sequence. You still get the same two shapes and spend one cut.': 'Trò chơi tôn trọng cài đặt Giảm chuyển động (Reduce Motion) trên thiết bị. Khi bật cài đặt này, hiệu ứng chỉ nảy nhẹ thay vì chiếu đủ đoạn hoạt cảnh, nhưng hình khối tách ra vẫn giữ nguyên.',
    'Can I split one of the new pieces again?': 'Tôi có thể cắt tiếp một nửa mới tách không?',
    'No. Both halves from a wand cut come back with faces, but neither can be split again. On a two-cut level, use the remaining cut on another eligible block.': 'Không. Dù cả hai nửa sau khi tách đều có khuôn mặt riêng, bạn không thể cắt lại chúng; ở màn có 2 lượt cắt, hãy dùng lượt còn lại cho khối khác.',
    'Ready for another board? <a href="/#play-now">Play Block Puzzle</a> or browse <a href="/blog/top-block-puzzle-torture-solutions-2026">Top Block Puzzle Torture Solutions (2026)</a> for more examples of pieces worth keeping.': 'Sẵn sàng thử màn mới? <a href="/#play-now">Chơi Block Puzzle</a> hoặc xem thêm <a href="/blog/top-block-puzzle-torture-solutions-2026">Tổng hợp cách giải Block Puzzle Torture (2026)</a>.',

    // Blog: Strategy
    'On Level 17, you tap F5 and a pink block runs all the way up column G. One square still looks wrong. Should you move pink down? Look at G6 before you touch anything. That square belongs to a piece you placed five moves earlier.': 'Ở Màn 17, bạn chạm F5 và khối hồng chạy dọc lên hết cột G nhưng vẫn thấy hụt một ô. Đừng vội kéo khối hồng xuống — hãy kiểm tra G6 trước, vì ô đó thuộc về một khối bạn đã đặt từ 5 nước trước.',
    'This Block Puzzle guide uses four <a href="/block-puzzle-torture-walkthrough">Block Puzzle Torture walkthroughs</a> to show how to work backward from a gap. Each diagram pauses a recorded route before the last one or two placements. Dark squares are occupied. The pale squares with dots are yours to fill. Count columns from the left and rows from the top. Try to name the piece that goes in each gap before opening the answer.': 'Bài hướng dẫn này lấy bốn <a href="/block-puzzle-torture-walkthrough">màn giải Block Puzzle Torture</a> làm ví dụ để chỉ cách suy ngược từ khoảng trống. Các ô tối đã được lấp, còn ô sáng có chấm là phần bạn cần điền. Đếm cột từ trái sang phải, hàng từ trên xuống dưới và thử đoán mảnh ghép trước khi mở đáp án.',
    'Start with the smallest board. You have a purple rectangle and two L shapes that look as if they could share the left edge. Place purple at C3. It covers columns C and D from row 2 to row 4. That gives you a useful boundary. Anything that crosses into C or D now has to do it along the top.': 'Bắt đầu với bàn cờ nhỏ nhất: bạn có khối chữ nhật tím và hai khối chữ L. Đặt khối tím ở C3 (phủ cột C, D từ hàng 2 đến hàng 4) để tạo ranh giới rõ ràng: mọi mảnh muốn chạm cột C hoặc D đều phải đi dọc theo hàng trên cùng.',
    'Teal has a long spine four squares tall. Only A and B have that much room. Imagine putting the spine in B. Its foot would stick into C4, which is already purple. Slide that idea one column left and the foot sits neatly on B4. Tap A4. Which of the two L shapes can still reach D1?': 'Khối xanh ngọc có sống lưng cao 4 ô nên chỉ vừa ở cột A hoặc B. Nếu đặt ở B thì chân khối sẽ đâm vào C4 (đã có khối tím). Dịch sang trái 1 cột để chân đặt gọn tại B4, tức chạm A4. Vậy chữ L nào còn chạm được D1?',
    'Lime reaches D1 from B1': 'Khối xanh lá vươn tới D1 từ B1',
    'The <a href="/block-puzzle-torture-walkthrough/level-1">Level 1 solution</a> finishes with lime at B1. Read the opening as three squares across the top and two more running down from B1. The corner counts once. Six purple squares, five teal squares and five lime squares make 16. If your counter shows 16/16, move the spare pink and orange pieces to the bin one at a time.': '<a href="/block-puzzle-torture-walkthrough/level-1">Lời giải Màn 1</a> khép lại bằng khối xanh lá tại B1: ba ô dọc hàng trên cùng và hai ô hướng xuống từ B1. Tổng 6 + 5 + 5 = 16 ô. Khi bộ đếm đạt 16/16, hãy kéo từng mảnh thừa hồng và cam vào thùng rác.',
    'For the <a href="/block-puzzle-torture-walkthrough/level-17">Level 17 walkthrough</a>, cut pink vertically after its second column and lime vertically after its fourth. Keep both left sections. Count on the enlarged piece each time. The board letters will matter later, when you put those sections down.': 'Với <a href="/block-puzzle-torture-walkthrough/level-17">hướng dẫn Màn 17</a>, hãy cắt dọc khối hồng sau cột thứ 2 và cắt dọc khối xanh lá sau cột thứ 4, giữ cả hai nửa bên trái.',
    'Play sky blue at B3, coral at E6, purple at B4, raspberry at B6 and yellow at E4. Stop here. Find the two separate openings. The one across the top is seven squares in total, but its longest horizontal run is only four. The other has a foot pointing left. How far down should the pink spine go?': 'Đặt xanh da trời ở B3, đỏ san hô ở E6, tím ở B4, đỏ mâm xôi ở B6 và vàng ở E4. Hãy quan sát hai khoảng trống còn lại: khe trên cùng gồm 7 ô với hàng ngang dài nhất 4 ô; khe bên phải có chân hướng sang trái. Sống lưng hồng cần kéo xuống đến đâu?',
    'Pink stops at G5': 'Khối hồng dừng ở G5',
    'Tap C1 with the left lime section. It spans B1 through D1 and B2 through E2. The left pink section goes at F5 and fills G1 through G5 plus F5. Check the boundary between G5 and G6. Coral should already occupy G6 and G7. If either is empty, compare the second placement with the walkthrough before changing a cut. A perfect pink strip cannot repair a missing corner in the base.': 'Chạm C1 để đặt phần xanh lá bên trái (phủ B1–D1 và B2–E2). Phần hồng bên trái đặt tại F5, lấp G1–G5 và F5. Kiểm tra G6 và G7 phải đang có khối đỏ san hô; nếu hụt, hãy xem lại bước thứ 2 trước khi cắt lại.',
    'Try the <a href="/block-puzzle-torture-walkthrough/level-27">Level 27 solution</a> with yellow cut after column 3 and blue cut below row 1. The direction changes between cuts. Keep the left part of yellow and the bottom of blue. In the tray, place coral at B5, purple at A1, orange at E7, green at D3 and lilac at B2.': 'Thử <a href="/block-puzzle-torture-walkthrough/level-27">lời giải Màn 27</a> bằng cách cắt vàng sau cột 3 (giữ bên trái) và cắt xanh dương dưới hàng 1 (giữ bên dưới). Đặt đỏ san hô tại B5, tím tại A1, cam tại E7, xanh lục tại D3 và tím nhạt tại B2.',
    'Read the lower opening one row at a time. Rows 5 and 6 each have three spaces. A single square rises above them at F4. Cover that square with your fingertip. The rest looks like a simple rectangle, which is why a straight cut across the top of yellow can be so tempting. Where would that leave F4?': 'Nhìn khe trống bên dưới theo từng hàng: hàng 5 và 6 mỗi hàng có 3 ô trống, cộng thêm 1 ô đơn nhô lên ở F4. Nếu cắt phẳng mất phần nhô này, ô F4 sẽ bị hụt.',
    'Keep the step on yellow': 'Giữ bậc nhô trên khối vàng',
    'The left yellow piece fits at F6. Its highest square fills F4. Now count the empty spaces at the upper right. Rows 1 and 2 each have three, from E to G. The lower blue piece makes exactly that rectangle when tapped at F2. If the last opening has six spaces scattered across three rows, compare the outlines of green and lilac first. The area is right, but the outline has changed.': 'Phần vàng bên trái đặt tại F6 để ô cao nhất lấp F4. Phía trên bên phải còn hình chữ nhật 3×2 từ cột E đến G ở hàng 1 và 2 — phần xanh dương bên dưới chạm F2 sẽ khít hoàn toàn.',
    'On <a href="/block-puzzle-torture-walkthrough/level-30">Level 30</a>, both swipes run from top to bottom. Cut yellow after column 2 and coral after column 3. The trick is deciding which half to keep. Before looking at the answer, trace the two corners with your eyes.': 'Ở <a href="/block-puzzle-torture-walkthrough/level-30">Màn 30</a>, cả hai đường cắt đều theo chiều dọc: cắt vàng sau cột 2 và cắt đỏ san hô sau cột 3. Mấu chốt là chọn đúng nửa cần giữ.',
    'Place lilac at D2, orange at A2, lime at C4, raspberry at D6 and teal at F6. Both openings now contain six squares. The bottom left has three spaces on each of two rows. The top right narrows from three spaces to two and then one. Which cut leaves a staircase?': 'Đặt tím nhạt tại D2, cam tại A2, xanh lá tại C4, đỏ mâm xôi tại D6 và xanh ngọc tại F6. Hai khe trống đều có 6 ô: góc dưới trái là hình chữ nhật 3×2, còn góc trên phải thu hẹp dần 3–2–1 như bậc thang.',
    'Use the right of yellow and the left of coral': 'Giữ bên phải khối vàng và bên trái khối đỏ san hô',
    'Yellow lands at F2. It fills E1 to G1, F2 and G2, then G3. Coral lands at B7, filling A6 through C6 and A7 through C7. Both taps land inside the shapes. Trying to line up their top left corners with the tap labels will shift the pieces out of place. Compare the filled squares with the diagram before you discard the spares.': 'Khối vàng đặt tại F2 (lấp E1–G1, F2–G2, G3). Khối đỏ san hô đặt tại B7 (lấp A6–C6 và A7–C7). Lưu ý điểm chạm nằm ở tâm khối chứ không phải góc trên trái; hãy đối chiếu sơ đồ trước khi bỏ mảnh thừa.',
    'Pick a corner that only one remaining piece can reach. Count how many squares are open on each row, keeping track of which side they touch. A pair of rows with three spaces each could form a rectangle or two offset strips. Put a finger on the leftmost empty square of each row to see whether they line up.': 'Hãy tìm một góc mà chỉ có một mảnh còn lại chạm tới được, đếm số ô trống trên từng hàng và đối chiếu xem mép trái của các hàng có thẳng hàng nhau hay bị lệch bậc.',
    'Next, try the cut in <a href="/block-puzzle-torture-cut">Cut practice</a>. Compare both fragments with the opening. If neither fits, go back to the first row where your board differs from the <a href="/block-puzzle-torture-walkthrough">walkthrough</a>. Check the piece touching that row. This gives you a specific move to replay instead of repeating the entire sequence from memory.': 'Sau đó thử cắt trong <a href="/block-puzzle-torture-cut">Luyện cắt</a>. Nếu không mảnh nào khớp, hãy đối chiếu lại từng hàng với <a href="/block-puzzle-torture-walkthrough">hướng dẫn giải màn</a> để tìm đúng nước đi cần sửa.',
    'To try this on another board, pick a route in <a href="/blog/top-block-puzzle-torture-solutions-2026">Top Solutions</a> and hide its final step. Predict the last piece from the empty squares, then open the solution to check your prediction.': 'Để luyện thêm, hãy chọn một màn trong <a href="/blog/top-block-puzzle-torture-solutions-2026">Lời giải nổi bật</a>, che bước cuối cùng đi để tự đoán mảnh cuối rồi mới mở đáp án kiểm tra.',
    'Why does the walkthrough start with different pieces?': 'Tại sao hướng dẫn lại bắt đầu bằng các mảnh khác?',
    'Check the mode and the starting shapes together. A Bin Rescue round has its own layout. Where a guide offers an older board, compare that view with your save first. Keep your browser data intact while you check.': 'Hãy kiểm tra đúng chế độ chơi và bộ mảnh ban đầu. Màn Cứu hộ thùng rác có bố cục riêng; nếu thấy khác bản hiện tại, hãy kiểm tra mục Bố cục cũ trong bài hướng dẫn và đừng xóa dữ liệu trình duyệt.',
    'Can I test a cut without spending scissors?': 'Tôi có thể thử cắt mà không tốn kéo không?',
    'Yes. Open Cut practice, select the same level and piece, and trace the proposed cut. Check the shape on both sides before returning to your game.': 'Có. Hãy mở mục Luyện cắt, chọn đúng màn và khối màu đó để cắt thử, kiểm tra hình dạng hai nửa rồi mới quay lại ván chơi thật.',
    'Do I have to follow the same order?': 'Tôi có bắt buộc phải đặt đúng thứ tự như hướng dẫn không?',
    'These diagrams show one checked route. If your moves differ, compare the occupied squares at the same stage. A different order can still give you the same opening.': 'Sơ đồ chỉ minh họa một lộ trình đã kiểm chứng. Bạn có thể đặt theo thứ tự khác miễn các ô đã lấp giống hệt nhau để tạo ra cùng khoảng trống cho nhát cắt.',

    // Blog: Top solutions 2026
    'Block Puzzle is a browser puzzle game. These Block Puzzle Torture solutions compare five main trays and five Bin Rescue molds using the exact moves we played.': 'Block Puzzle là trò chơi xếp khối trên trình duyệt. Bài tổng hợp này so sánh 5 màn chính và 5 màn Cứu hộ thùng rác kèm từng nước đi chính xác đã được kiểm chứng.',
    'The same number can point to two different Bin Rescue molds. Check the second tile in your collection. The newer sequence has a 7×7 board there. An earlier save can have a 6×6 board instead. Open the corresponding Bin solution and choose <strong>Different board?</strong> before you follow the tap order.': 'Cùng một số màn có thể ứng với hai bố cục Cứu hộ thùng rác khác nhau tùy phiên bản bản lưu (7×7 ở bản mới hoặc 6×6 ở bản cũ cho Thùng rác 2). Hãy mở trang giải màn tương ứng và bấm <strong>Bàn cờ khác?</strong> nếu bàn của bạn khác hình minh họa.',
    'Which solution uses the fewest cuts?': 'Màn nào cần ít lượt cắt nhất?',
    'The current Bin 8 solution needs zero cuts. On the surface, the Level 26 solution needs just one.': 'Bản mới của Thùng rác 8 không cần lượt cắt nào (0 cắt). Ở các màn chính phía trên, Màn 26 chỉ cần 1 lượt cắt.',
    'Can I practice before changing my board?': 'Tôi có thể luyện tập trước khi đi nước thật không?',
    'Yes. Open Practice cuts in a separate tab. The practice board lets you repeat either cut without touching the tray you left open.': 'Có. Hãy mở Luyện cắt ở một tab khác để thử cắt nhiều lần mà không ảnh hưởng tới khay đang chơi.',
    'How were the solutions checked?': 'Các lời giải được kiểm tra ra sao?',
    'We ran each route in a browser, placed the pieces, then checked the main victory screen or the new tile in the rescue collection.': 'Chúng tôi chạy thử từng lộ trình trên trình duyệt, xếp đủ các khối và xác nhận màn thắng hoặc ô mảnh cứu hộ mới được ghi nhận.',

    // Cut guide overview + FAQ
    'Keep the colored piece. The gray squares are spare. Count rows from the top and columns from the left. <a href="#cut-guide">Read the cut guide</a>.': 'Giữ phần có màu, các ô màu xám là phần thừa. Đếm hàng từ trên xuống và cột từ trái sang phải. <a href="#cut-guide">Xem hướng dẫn cắt</a>.',
    'How do I cut the orange block on Level 2?': 'Làm sao cắt khối cam ở Màn 2?',
    'Tap the scissors, then the orange block. Count the single square at the top as row one. Swipe just below row three. Keep the five squares above the line and tap <strong>A3</strong>, the first square in the third row of the tray. <a href="/block-puzzle-torture-walkthrough/level-2">See the Level 2 placements</a>.': 'Chạm cây kéo rồi chạm khối cam. Tính ô đơn trên cùng là hàng 1, vuốt ngang ngay dưới hàng 3. Giữ 5 ô phía trên nét cắt rồi chạm <strong>A3</strong> (ô đầu tiên hàng thứ 3 trên khay). <a href="/block-puzzle-torture-walkthrough/level-2">Xem cách đặt Màn 2</a>.',
    'Where are the scissors?': 'Cây kéo nằm ở đâu?',
    'Look just left of <strong>Hint</strong> at the bottom of the game. On Level 2 the scissors say <strong>1 left</strong>. Tap them, then tap the orange block. In the <a href="#level-2">Level 2 practice</a> above, the block is already enlarged.': 'Nhìn sang trái nút <strong>Gợi ý (Hint)</strong> ở cạnh dưới màn hình. Ở Màn 2 biểu tượng kéo ghi còn 1 lượt. Chạm vào kéo rồi chạm khối cam (ở khung luyện cắt phía trên, khối đã được phóng to sẵn).',
    'When do I get my first cut?': 'Khi nào tôi có lượt cắt đầu tiên?',
    'Level 2 gives you one cut. You can finish Level 1 with three whole blocks, so you won’t see scissors there.': 'Màn 2 cho bạn 1 lượt cắt. Màn 1 chỉ cần 3 khối nguyên nên chưa có cây kéo.',
    'Why won’t the block split?': 'Tại sao khối không chịu tách đôi?',
    'Start just outside the block. Drag through the gap between two rows or columns and lift your finger only after you pass the far edge. If you stop inside a square, the block can stay in one piece.': 'Hãy đặt tay từ mép ngoài khối, kéo thẳng qua rãnh giữa hai hàng hoặc hai cột và chỉ nhấc ngón tay khi đã vượt qua mép bên kia. Nếu dừng giữa ô vuông, khối sẽ không tách.',
    'What do I keep after the cut?': 'Sau khi cắt thì giữ lại nửa nào?',
    'Match the shape of the gap. On <a href="/block-puzzle-torture-walkthrough/level-19">Level 19</a>, both pieces have four squares, but only the 2×2 piece on the right fits at <strong>A1</strong>. In the <a href="#cuts">cut diagrams</a>, keep the colored piece and set the gray one aside.': 'Đối chiếu hình dạng với khe trống. Ví dụ ở <a href="/block-puzzle-torture-walkthrough/level-19">Màn 19</a>, cả hai nửa đều có 4 ô nhưng chỉ khối vuông 2×2 bên phải mới đặt vừa tại <strong>A1</strong>. Trong các <a href="#cuts">sơ đồ cắt</a>, luôn giữ phần có màu và bỏ phần màu xám.',
    'How many cuts does each level need?': 'Mỗi màn cần bao nhiêu nhát cắt?',
    'These solutions use one cut on Levels 2–12, 19, 23, 25 and 26, and two on Levels 13–18, 20–22, 24 and 27–30. That makes 43 cuts. On <a href="/block-puzzle-torture-walkthrough/level-16">Level 16</a>, keep the bottom of the green block for <strong>F2</strong> and the right side of the pink block for <strong>E4</strong>.': 'Các lời giải dùng 1 nhát cắt ở Màn 2–12, 19, 23, 25, 26 và 2 nhát ở Màn 13–18, 20–22, 24, 27–30 — tổng cộng 43 nhát cắt. Ví dụ ở <a href="/block-puzzle-torture-walkthrough/level-16">Màn 16</a>, giữ phần dưới khối xanh lục cho <strong>F2</strong> và phần phải khối hồng cho <strong>E4</strong>.',
    'Who should use the practice board?': 'Khi nào nên dùng bảng luyện cắt?',
    'This Block Puzzle Torture cut guide covers all 43 cuts from Levels 2–30. Swipe along the dashed line to practice without using up a move in your game.': 'Trang hướng dẫn này tổng hợp đủ 43 nhát cắt từ Màn 2–30. Vuốt theo đường nét đứt để tập cắt thoải mái mà không tốn lượt trong ván thật.',
    'If you know which block to cut but keep missing the line, <a href="#level-2">try the cut here</a> without spending a move. Choose <strong>Show cut</strong> to watch the stroke first.': 'Nếu bạn đã biết khối cần cắt nhưng hay vuốt lệch hàng, hãy <a href="#level-2">tập cắt tại đây</a> và bấm <strong>Xem cách cắt</strong> để xem mẫu trước.',
    'If you know which block to cut but keep missing the line, <a href="#practice">try the cut here</a> without spending a move. Choose <strong>Show cut</strong> to watch the stroke first.': 'Nếu bạn đã biết khối cần cắt nhưng hay vuốt lệch hàng, hãy <a href="#practice">tập cắt tại đây</a> và bấm <strong>Xem cách cắt</strong> để xem mẫu trước.',
    'Match the shape of the gap. On <a href="/block-puzzle-torture-walkthrough/level-19">Level 19</a>, both pieces have four squares, but only the 2×2 piece on the right fits at <strong>A1</strong>. In the <a href="#cut-diagrams">cut diagrams</a>, keep the colored piece and set the gray one aside.': 'Đối chiếu hình dạng với khe trống. Ví dụ ở <a href="/block-puzzle-torture-walkthrough/level-19">Màn 19</a>, cả hai nửa đều có 4 ô nhưng chỉ khối vuông 2×2 bên phải mới đặt vừa tại <strong>A1</strong>. Trong các <a href="#cut-diagrams">sơ đồ cắt</a>, luôn giữ phần có màu và bỏ phần màu xám.',
    '<a href="/">Play Block Puzzle</a> or <a href="/block-puzzle-torture-walkthrough">browse all 30 level solutions</a>.': '<a href="/">Chơi Block Puzzle</a> hoặc <a href="/block-puzzle-torture-walkthrough">xem toàn bộ lời giải 30 màn</a>.',
    '<a href="/#play-now">Play Block Puzzle</a> or <a href="/block-puzzle-torture-walkthrough">browse all 30 level solutions</a>.': '<a href="/#play-now">Chơi Block Puzzle</a> hoặc <a href="/block-puzzle-torture-walkthrough">xem toàn bộ lời giải 30 màn</a>.',

    // Walkthrough index
    'Choose a level for a <strong>step-by-step</strong> solution with screenshots.': 'Chọn một màn để xem lời giải <strong>từng bước</strong> kèm hình minh họa.',
    'Keep going on the surface or pause and head down into the bin. Each mode saves your progress separately.': 'Bạn có thể tiếp tục leo các màn chính phía trên hoặc bấm Tạm dừng để xuống cứu hộ trong thùng rác. Hai chế độ lưu tiến trình riêng.',
    'Want a hint before you see the finished board? Find your level below and read the first move. The numbered steps show which piece to select and where to tap. For a picture of each move, open the level number.': 'Muốn xem gợi ý trước khi xem cả bàn hoàn chỉnh? Hãy tìm màn bạn đang chơi bên dưới. Các bước đánh số chỉ rõ cần chọn khối nào và chạm vào ô nào.',
    '<strong>Reading the board</strong> · A1 is the top left square. B3 is the second column from the left and the third row down. A tap target can sit in the middle of a piece. If you prefer to drag, line up the edges with the picture in the full solution.': '<strong>Cách đọc tọa độ</strong> · A1 là ô trên cùng bên trái; B3 là cột thứ 2 từ trái sang, hàng thứ 3 từ trên xuống. Điểm chạm thường nằm ở giữa khối; nếu bạn kéo tay, hãy căn theo viền trong ảnh lời giải.',
    'Compare your board with these six screenshots from Block Puzzle. Each tray is full. The pieces below it are the ones to throw away. Tap a picture to replay the placement order.': 'Đối chiếu bàn cờ với 6 ảnh chụp từ Block Puzzle bên dưới. Khi khay đã đầy, các mảnh nằm dưới khay là đồ thừa cần bỏ vào thùng rác.',
    'Each of the first 30 main levels has a walkthrough here. Pick a level to see its starting pieces, then use the arrows to follow each move. The final board shows which squares each block covers. For a tricky split, open the cut diagrams to see the line, the piece to keep and its tap target.': 'Mỗi màn trong 30 màn đầu đều có hướng dẫn riêng tại đây: ảnh bàn cờ ban đầu, thứ tự chạm từng bước, bàn hoàn chỉnh và sơ đồ đường cắt chi tiết.',
    'How many taps does a Block Puzzle Torture solution take?': 'Mỗi lời giải Block Puzzle Torture cần bao nhiêu lần đặt khối?',
    'Count one placement per piece. Levels 1–3 take three placements each, levels 4–9 take four, and levels 10–12 take five. Levels 13–15 take six. Levels 16–18 and 20 take seven, while Level 19 drops back to five. Levels 21–25 take six, seven, five, seven and three placements in that order. Levels 26–30 take five, seven, seven, six and seven. Cuts and trips to the bin are extra.': 'Tính mỗi mảnh 1 lần đặt: Màn 1–3 cần 3 bước; Màn 4–9 cần 4 bước; Màn 10–12 cần 5 bước; Màn 13–15 cần 6 bước; Màn 16–18 và 20 cần 7 bước; Màn 19 còn 5 bước; Màn 21–25 lần lượt là 6, 7, 5, 7, 3 bước; Màn 26–30 là 5, 7, 7, 6, 7 bước (chưa tính thao tác cắt và bỏ rác).',
    'Why won’t the next level open?': 'Tại sao màn tiếp theo chưa mở?',
    'Check the counter before moving any more blocks. On a 4 × 4 tray, 15/16 means you still need one square. At 16/16 the tray is full. Drag each leftover piece into the bin separately, including any scraps from a cut. When the victory screen appears, choose Next level.': 'Hãy kiểm tra bộ đếm ô trước. Ví dụ trên khay 4×4, 15/16 nghĩa là còn thiếu 1 ô; khi đủ 16/16, bạn phải kéo từng mảnh thừa (kể cả phần cắt bỏ) vào thùng rác thì màn thắng mới hiện ra.',
    'How do I read the tap targets?': 'Đọc tọa độ chạm như thế nào?',
    'Start with A1 at the top left. Letters run across and numbers run down. Select a piece, then tap the square listed for that step. If you drag instead, match its edges to the diagram.': 'Bắt đầu từ A1 ở góc trên trái (chữ cái chạy ngang, số chạy dọc). Chọn khối rồi chạm đúng ô ghi trong bước, hoặc kéo sao cho khớp mép với sơ đồ.',
    'How were these solutions checked?': 'Các lời giải này đã được kiểm chứng thế nào?',
    'We played levels 1–30 with browser automation on Block Puzzle. Each guide follows a route that filled the tray, cleared every spare piece and reached the victory screen. Other routes may also work.': 'Chúng tôi đã chạy kiểm tra toàn bộ Màn 1–30 trên trình duyệt với Block Puzzle, đảm bảo lấp đầy khay, dọn sạch mảnh thừa và qua màn thành công (bạn vẫn có thể có cách xếp khác tương đương).',

    // Bin Rescue index
    'At <a href="/block-puzzle-torture-walkthrough/level-20">Level 20</a>, tap <b>Pause</b> and choose <b>Go down into the bin</b>.': 'Ở <a href="/block-puzzle-torture-walkthrough/level-20">Màn 20</a>, chạm <b>Tạm dừng (Pause)</b> và chọn <b>Xuống thùng rác</b>.',
    'How do I get into the trash can?': 'Làm sao để vào chế độ Cứu hộ thùng rác?',
    'In Block Puzzle Torture, dropping a spare block into the trash can and going down into it are two different moves. You can throw away leftovers as soon as you fill your first tray.': 'Trong Block Puzzle Torture, vứt mảnh thừa vào thùng rác và chui xuống bên trong thùng rác là hai việc khác nhau. Bạn vứt rác ngay từ màn đầu, còn chế độ chui xuống thùng rác sẽ mở sau.',
    'Bin Rescue opens when you reach Level 20. You can go down before placing a single block on that level.': 'Chế độ Cứu hộ thùng rác mở khi bạn đạt Màn 20. Bạn có thể xuống hầm thùng rác ngay khi vừa vào Màn 20 mà chưa cần đặt khối nào.',
    'Tap the two pause bars in the top right.': 'Chạm biểu tượng hai gạch tạm dừng ở góc trên bên phải.',
    'Look below <strong>Restart</strong> and <strong>Guide</strong> for the yellow button with a smiling bin.': 'Nhìn bên dưới nút <strong>Chơi lại</strong> và <strong>Hướng dẫn</strong> để tìm nút màu vàng có hình thùng rác đang cười.',
    'Tap it to start Bin 1 or pick up where you left off underground.': 'Chạm nút đó để bắt đầu Thùng rác 1 hoặc chơi tiếp phần cứu hộ đang dở.',
    'Already on Level 21 or higher? Open the same pause menu. You don’t have to replay Level 20.': 'Nếu bạn đã qua Màn 21 trở lên, chỉ cần mở lại đúng menu Tạm dừng đó chứ không cần chơi lại Màn 20.',
    'What changes inside the bin?': 'Bên trong thùng rác có gì khác?',
    'Upstairs, you throw away every block that won’t fit. Down here, the aim is to save as many different blocks as the mold asks for. Leave the damaged squares alone and fill the usable ones. Check <strong>Blocks used</strong> before you make the last move.': 'Ở trên mặt đất, bạn vứt bỏ mọi khối dư. Dưới thùng rác, mục tiêu là cứu đúng số lượng khối khác nhau mà khuôn yêu cầu. Hãy tránh các ô bị hỏng và lấp đầy các ô lành, nhớ kiểm tra mục <strong>Số khối đã dùng</strong> trước nước cuối.',
    'A full mold can still be one block short. Imagine you need seven blocks. Five whole blocks and two halves of the same block make seven pieces, but the counter only reaches six. Try replacing one half with a piece from a different block.': 'Đôi khi khuôn đã đầy nhưng vẫn thiếu 1 khối trong bộ đếm: hai nửa cắt ra từ cùng một khối chỉ được tính là 1 khối duy nhất. Hãy thay một nửa bằng mảnh từ khối khác màu.',
    'How do I solve Bin Level 1?': 'Cách giải Thùng rác Màn 1?',
    'Use <strong>seven blocks and no cuts</strong>. Count from the top left of the 6×6 grid, including the missing corners. Letters go across and numbers go down.': 'Dùng <strong>7 khối và không cần cắt</strong>. Đếm từ góc trên trái của lưới 6×6 (tính cả các góc bị khuyết): chữ cái ngang, số dọc.',
    '<b>A5</b> Choose blue. Its long side follows the left wall.': '<b>A5</b> Chọn khối xanh dương, cạnh dài áp sát tường trái.',
    '<b>A1</b> Fit orange into the top left, above blue.': '<b>A1</b> Đặt khối cam ở góc trên trái, ngay phía trên khối xanh dương.',
    '<b>E3</b> Place teal around the notch on the right.': '<b>E3</b> Đặt khối xanh ngọc ôm lấy góc khuyết bên phải.',
    'Finish with coral at <strong>F5</strong>, lime at <strong>B3</strong>, purple at <strong>D2</strong> and pink at <strong>D5</strong>. The three pieces left below the mold can stay there.': 'Hoàn tất với đỏ san hô ở <strong>F5</strong>, xanh lá ở <strong>B3</strong>, tím ở <strong>D2</strong> và hồng ở <strong>D5</strong>. Ba mảnh còn lại dưới khuôn có thể giữ nguyên.',
    'Hints for Bin Levels 2–10': 'Gợi ý nhanh Thùng rác Màn 2–10',
    '<a href="/block-puzzle-torture-bin/level-2">Bin 2</a> Save the five-square purple staircase for last. Its bottom two squares fit the gap at the top.': '<a href="/block-puzzle-torture-bin/level-2">Thùng rác 2</a> Dành bậc thang tím 5 ô đến cuối; 2 ô đáy của nó vừa khít khoảng trống trên cùng.',
    '<a href="/block-puzzle-torture-bin/level-3">Bin 3</a> A1 is missing. Tap C1 to lay teal across the top and leave the right edge for blue.': '<a href="/block-puzzle-torture-bin/level-3">Thùng rác 3</a> Ô A1 bị khuyết. Chạm C1 để đặt xanh ngọc ngang phía trên và chừa cạnh phải cho xanh dương.',
    '<a href="/block-puzzle-torture-bin/level-4">Bin 4</a> A2 is blocked. Keep A1, B1 and B2 free for the yellow corner.': '<a href="/block-puzzle-torture-bin/level-4">Thùng rác 4</a> Ô A2 bị khóa. Chừa trống A1, B1 và B2 cho góc khối vàng.',
    '<a href="/block-puzzle-torture-bin/level-5">Bin 5</a> Purple wraps around A1. Save the gap at C1 and D1 for the orange pair.': '<a href="/block-puzzle-torture-bin/level-5">Thùng rác 5</a> Khối tím ôm quanh A1. Chừa khe C1 và D1 cho cặp ô cam.',
    'Look at the missing squares first. Bin 3, 4 and 5 all use a 6×6 mold, but their corners tell you which move to make.': 'Hãy nhìn các ô bị khuyết trước. Thùng rác 3, 4 và 5 đều dùng khuôn 6×6 nhưng các góc khuyết sẽ quyết định cách xếp.',
    'Who can play Bin Rescue? Is it free?': 'Ai có thể chơi Cứu hộ thùng rác? Có miễn phí không?',
    'Anyone who reaches Level 20 on Block Puzzle can play. There’s no sign-up or fee. If the button is missing, check the level number in the browser where you played.': 'Bất kỳ ai đạt Màn 20 trên Block Puzzle đều chơi được hoàn toàn miễn phí, không cần đăng ký.',
    'Why doesn’t my board match the guide?': 'Tại sao bàn cờ của tôi khác trong hướng dẫn?',
    'Look at Bin 2. New games use a 7×7 mold with a purple staircase. A 6×6 mold with a teal bar means your save follows the earlier order. Open the matching guide for <a href="/block-puzzle-torture-bin/level-2#older-board">Bin 2</a>, <a href="/block-puzzle-torture-bin/level-3#older-board">Bin 3</a>, <a href="/block-puzzle-torture-bin/level-4#older-board">Bin 4</a>, <a href="/block-puzzle-torture-bin/level-5#older-board">Bin 5</a>. Already on a later puzzle? Tap <strong>Different board?</strong> in its guide to compare the two starting layouts.': 'Hãy kiểm tra Thùng rác 2: bản mới dùng khuôn 7×7 có bậc thang tím, còn bản lưu cũ dùng khuôn 6×6. Trong trang giải từng màn thùng rác đều có nút <strong>Bàn cờ khác?</strong> để chuyển giữa hai bố cục.',
    'Do I have to go down to unlock Level 21?': 'Có bắt buộc phải xuống thùng rác để mở Màn 21 không?',
    'No. Stay on the surface and finish <a href="/block-puzzle-torture-walkthrough/level-20">Level 20</a> to continue to <a href="/block-puzzle-torture-walkthrough/level-21">Level 21</a>. Rescuing blocks adds tiles to your bin progress separately.': 'Không. Chỉ cần hoàn thành <a href="/block-puzzle-torture-walkthrough/level-20">Màn 20</a> ở trên là mở được <a href="/block-puzzle-torture-walkthrough/level-21">Màn 21</a>; Cứu hộ thùng rác tính tiến trình riêng.',
    'How do I get back up without losing progress?': 'Làm sao quay lên trên mà không mất tiến trình?',
    'Finish the mold to save its tile, then pause and tap the up arrow. Keep using the same browser on the same device. Clearing site data can remove your local progress.': 'Hãy xếp xong khuôn để hệ thống lưu ô hoàn thành, rồi bấm Tạm dừng và chọn mũi tên đi lên.',

    // Walkthrough index cards & chips
    'Choose a level for a <span style="white-space:nowrap">step-by-step</span> solution with screenshots. <a style="color:var(--navy);font-weight:700" href="#hint-title">Jump to hints and tap order</a>': 'Chọn một màn để xem lời giải <span style="white-space:nowrap">từng bước</span> kèm hình minh họa. <a style="color:var(--navy);font-weight:700" href="#hint-title">Chuyển tới gợi ý và thứ tự chạm</a>',
    '<b>Reading the board</b> · A1 is the top left square. B3 is the second column from the left and the third row down. A tap target can sit in the middle of a piece. If you prefer to drag, line up the edges with the picture in the full solution.': '<b>Cách đọc bàn cờ</b> · A1 là ô trên cùng bên trái; B3 là cột thứ 2 từ trái sang, hàng thứ 3 từ trên xuống. Điểm chạm thường nằm ở giữa khối; nếu bạn kéo tay, hãy căn theo mép trong ảnh lời giải đầy đủ.',
    '<a href="/blog/top-block-puzzle-torture-solutions-2026">Top Block Puzzle Torture Solutions (2026)</a> · <a href="/blog/block-puzzle-friendly">Block Puzzle Friendly – Magic Wand</a> · <a href="/utopia">Block Puzzle Utopia – Hammer Mode</a> · <a href="/friendly">Friendly Mode</a>': '<a href="/blog/top-block-puzzle-torture-solutions-2026">Tổng hợp lời giải nổi bật (2026)</a> · <a href="/blog/block-puzzle-friendly">Block Puzzle Friendly – Đũa phép</a> · <a href="/utopia">Block Puzzle Utopia – Chế độ Búa</a> · <a href="/friendly">Chế độ Friendly</a>',
    'Level 1 uses only whole blocks. From Level 2, look next to Hint at the bottom of the game. If you want to try a swipe without using a cut on your board, <a href="/block-puzzle-torture-cut#level-2">practice the first orange cut</a>. You can replay it as often as you like.': 'Màn 1 chỉ dùng khối nguyên. Từ Màn 2, hãy nhìn cạnh nút Hint ở đáy màn hình. Nếu muốn tập vuốt mà không tốn lượt cắt trong game, hãy <a href="/block-puzzle-torture-cut#level-2">luyện cắt khối cam đầu tiên</a> thoải mái bao nhiêu lần tùy thích.',
    'The Level 1 walkthrough starts with purple at C3, leaving the whole top row free. The tall teal L hugs the left wall with its foot pointing right. Lime fills the upside-down L above purple. Drag pink and orange to the bin.': 'Hướng dẫn Màn 1 bắt đầu với khối tím ở C3, chừa trống toàn bộ hàng trên cùng. Chữ L xanh ngọc cao áp sát mép trái với chân hướng sang phải. Xanh lá lấp chữ L ngược phía trên khối tím. Kéo hồng và cam vào thùng rác.',
    'The first cut in this Block Puzzle Torture walkthrough is on orange, the last piece you place at A3. Cut below its third row and save the five squares above the line. Set down lime and pink first. If a single orange square sticks up into the opening, it belongs in the second column.': 'Nhát cắt đầu tiên là trên khối cam (đặt cuối cùng tại A3): cắt dưới hàng thứ 3 và giữ 5 ô phía trên. Đặt xanh lá và hồng trước; ô đơn nhô lên của khối cam nằm ở cột thứ 2.',
    'The Level 3 solution needs a straight strip down the right edge, so keep column D clear. Cut sky blue just after its first column and keep the left side. Once lime and purple are in place, check that all four spaces on the right edge are still empty.': 'Màn 3 cần một thanh thẳng dọc cạnh phải nên hãy giữ trống cột D. Cắt xanh da trời ngay sau cột đầu tiên và giữ phần bên trái. Sau khi đặt xanh lá và tím, đảm bảo cả 4 ô ở mép phải vẫn trống.',
    'The key to this solution is a 2×2 gap for blue at A3. Split blue below row two to get a small square from the top. Place green, yellow and coral in that order. The gap at the lower left should be two squares wide and two high.': 'Mấu chốt là chừa khoảng trống 2×2 cho khối xanh dương tại A3. Tách khối xanh dương dưới hàng 2 để lấy hình vuông nhỏ phía trên. Đặt xanh lục, vàng và đỏ san hô trước.',
    'For the Level 5 solution, leave three squares along the bottom for raspberry at B4. Sky blue goes down first, then yellow. Cut orange after its third column and keep the left piece. Its short lower end should fit just above the strip.': 'Màn 5 chừa 3 ô dưới cùng cho đỏ mâm xôi tại B4. Đặt xanh da trời rồi vàng. Cắt cam sau cột 3 và giữ nửa bên trái để khớp ngay phía trên thanh dưới.',
    'For the Level 6 solution, count the narrow tip of coral as row one and cut below row four. A cut here removes the two squares at the very bottom. Put raspberry, green and yellow on the board before trying to slide the tall coral piece down the left edge.': 'Màn 6 tính mũi nhọn trên cùng của đỏ san hô là hàng 1 rồi cắt dưới hàng 4 để bỏ 2 ô đáy. Đặt đỏ mâm xôi, xanh lục và vàng trước khi đặt mảnh đỏ san hô cao sát mép trái.',
    'The first 5×5 solution in this walkthrough starts with teal against the left wall at A2. Yellow and pink bring the count to 19 out of 25. Cut just before the last column of coral. The six squares you keep form a small rectangle that fits below the first two pieces.': 'Màn 5×5 đầu tiên bắt đầu với xanh ngọc sát mép trái tại A2. Vàng và hồng đưa tổng lên 19/25 ô. Cắt ngay trước cột cuối của đỏ san hô để lấy hình chữ nhật 6 ô đặt ở bên dưới.',
    'The Level 8 walkthrough builds inward from D1 and A2, leaving the lower left for teal. Start lime on the right and sky blue on the left, then set purple lower down. Cut teal below row two. The five squares above the line fit into the opening on the lower left.': 'Màn 8 xếp từ D1 và A2 vào trong, chừa góc dưới trái cho xanh ngọc. Đặt xanh lá bên phải, xanh da trời bên trái, rồi tím ở phía dưới. Cắt xanh ngọc dưới hàng 2 và giữ 5 ô trên.',
    'Start this solution with coral across the top at B1 and yellow on the right at D2. Save a spot for blue at the left edge before you add pink. Cut pink across the middle and take the wider bottom half. Its two rows should fill the final seven spaces.': 'Bắt đầu bằng đỏ san hô ở B1 và vàng bên phải ở D2. Chừa chỗ cho xanh dương ở mép trái. Cắt ngang khối hồng và lấy nửa dưới lớn hơn (7 ô) để lấp kín phần còn lại.',
    'The last tap in the Level 10 walkthrough is A1, so keep the upper left corner open. Cut straight across lime just below the first row. The piece you want has a long bar and a square hanging down at either end. Set the four whole blocks first so those ends have somewhere to go.': 'Bước cuối Màn 10 chạm A1 nên hãy chừa trống góc trên trái. Cắt ngang khối xanh lá ngay dưới hàng đầu tiên, lấy thanh dài có hai đầu thòng xuống. Đặt 4 khối nguyên trước.',
    'For the Level 11 solution, slice purple vertically just after column one. The useful piece sits on the right and has a single square rising above a wider base. Place pink, blue and teal, then tuck yellow into the upper left before setting purple below it.': 'Màn 11 cắt dọc khối tím ngay sau cột 1, giữ phần bên phải có 1 ô nhô trên nền rộng. Đặt hồng, xanh dương, xanh ngọc và vàng ở góc trên trái trước khi đặt tím.',
    'The Level 12 walkthrough puts orange at A5 and raspberry above it at A2 after lime and purple. Cut the bottom square off lilac by crossing below its second row. Check the opening along the top for a run of four empty spaces and a single space underneath.': 'Màn 12 đặt cam ở A5 và đỏ mâm xôi phía trên tại A2 sau xanh lá và tím. Cắt bỏ ô đáy của tím nhạt (cắt dưới hàng 2) để khớp vào khe 4 ô dọc hàng trên cùng.',
    'Level 13 is the first two-cut solution in this Block Puzzle Torture walkthrough. Take the lower six squares of yellow and the left five of coral. Set sky blue, raspberry and blue first, then pink. The last two gaps sit on the left, with yellow lower than coral.': 'Màn 13 là màn đầu tiên dùng 2 nhát cắt: lấy 6 ô dưới của vàng và 5 ô trái của đỏ san hô. Đặt xanh da trời, đỏ mâm xôi, xanh dương, hồng trước rồi điền hai khe bên trái.',
    'The Level 14 solution uses two horizontal cuts, one to keep the top and one to keep the bottom. Cut teal below row four and save the top. Cut green below row one and save the bottom. After four whole pieces, fit teal beside green along the upper edge.': 'Màn 14 dùng 2 nhát cắt ngang: cắt xanh ngọc dưới hàng 4 (giữ phần trên) và cắt xanh lục dưới hàng 1 (giữ phần dưới). Sau 4 khối nguyên, ghép cả hai dọc cạnh trên.',
    'In this walkthrough, sky blue goes high on the right at E2, followed by coral, purple and then raspberry at E5. Split orange below row three and yellow after column three. Place the larger yellow piece first. The small orange hook finishes the gap along the top.': 'Xanh da trời đặt ở E2, tiếp theo là đỏ san hô, tím và đỏ mâm xôi tại E5. Cắt cam dưới hàng 3 và vàng sau cột 3; đặt mảnh vàng lớn trước rồi dùng móc cam nhỏ lấp cạnh trên.',
    'Use the counter to check the first 7×7 solution in this walkthrough. Five whole blocks should bring you to 36 out of 49. Remove the top row of green and the first column of pink. Green covers seven more spaces, leaving exactly six for pink.': 'Màn 7×7 đầu tiên: 5 khối nguyên đưa bộ đếm tới 36/49 ô. Bỏ hàng trên cùng của xanh lục và cột đầu của hồng. Xanh lục lấp 7 ô, chừa đúng 6 ô cho hồng.',
    'The Level 17 solution uses two vertical cuts to make a narrow pink piece and a wide lime piece. Keep the left two columns of pink and the left four of lime. After the five whole blocks, place the wide lime piece near the top and the slender pink piece down the right side.': 'Màn 17 dùng 2 nhát cắt dọc: giữ 2 cột trái của hồng và 4 cột trái của xanh lá. Sau 5 khối nguyên, đặt xanh lá ở phía trên và dải hồng mảnh dọc cạnh phải.',
    'In the Level 18 walkthrough, slice both lilac and coral just below row three. Their top pieces have different jobs. The broad lilac piece covers seven spaces near the upper left. The little coral piece fits the bottom right with its long side running up the edge.': 'Màn 18 cắt cả tím nhạt và đỏ san hô ngay dưới hàng 3, đều giữ phần trên: mảnh tím nhạt 7 ô đặt gần góc trên trái, mảnh đỏ san hô 4 ô đặt ở góc dưới phải.',
    'The Level 19 solution brings you back to a 5×5 tray with green at A4. This time you only need one cut. Slice sky blue after its first column and set the square on the right aside. When green, lime, pink and raspberry bring the counter to 21, finish the top left.': 'Màn 19 quay lại khay 5×5 với xanh lục ở A4. Cắt xanh da trời sau cột 1 và giữ vuông 2×2 bên phải. Khi bộ đếm đạt 21/25, đặt mảnh đó vào góc trên trái.',
    'Each cut piece in the Level 20 solution needs to cover seven squares. Keep lilac to the left of the fourth seam and blue above the second horizontal seam. Fill the lower part of the board with the five whole blocks. Place lilac before blue to finish the top.': 'Màn 20 cần hai mảnh cắt đều 7 ô: giữ phần trái cột 4 của tím nhạt và phần trên hàng 2 của xanh dương. Xếp 5 khối nguyên ở phần dưới rồi đặt tím nhạt và xanh dương lên trên.',
    'The Level 21 walkthrough starts with yellow at E3, then green at B1 to cover A1 through C2.': 'Hướng dẫn Màn 21 bắt đầu bằng vàng tại E3, sau đó xanh lục tại B1 phủ từ A1 đến C2.',
    'For this solution, count three rows down on both teal and pink before you swipe. Both cuts run horizontally, and you keep both top sections.': 'Ở Màn 22, đếm xuống 3 hàng trên cả xanh ngọc và hồng rồi cắt ngang, giữ cả hai phần phía trên.',
    'The Level 23 walkthrough saves the left piece of blue for B2 after four whole blocks. The smaller tray takes just five placements.': 'Màn 23 giữ phần trái của xanh dương cho ô B2 sau 4 khối nguyên. Khay nhỏ chỉ cần đúng 5 bước đặt.',
    'In this solution, keep the left side of blue for E2 and the right side of lime for A4. The first five placements use whole blocks.': 'Ở Màn 24, giữ phần trái khối xanh dương cho E2 và phần phải khối xanh lá cho A4 sau 5 khối nguyên đầu.',
    'The Level 25 walkthrough takes just three taps, starting with teal at B1. Keep the upper six squares of pink for the last one.': 'Màn 25 chỉ mất 3 lượt chạm, mở đầu với xanh ngọc tại B1. Giữ 6 ô trên của hồng cho bước cuối.',
    'Trace the blue hook across the top and down the right wall to check the Level 26 solution. It covers E1 through E4, leaving E5 for teal. Cut lime below row 2.': 'Theo dõi móc xanh dương ngang cạnh trên và dọc tường phải (E1–E4, chừa E5 cho xanh ngọc). Cắt xanh lá dưới hàng 2.',
    'The Level 27 walkthrough starts in opposite corners with coral at B5 and purple at A1. Coral reaches A7, while purple wraps around A1. Orange then runs across the remaining five bottom squares. Cut yellow after column 3 and blue below row 1.': 'Màn 27 khởi đầu ở hai góc đối diện: đỏ san hô ở B5 và tím ở A1, rồi cam trải dọc 5 ô đáy. Cắt vàng sau cột 3 và xanh dương dưới hàng 1.',
    'The first move in this solution puts purple at E6 to form the lower right corner. Look for its arm extending left to D6. It stops one row above the last orange tap. Cut pink after column 1 and orange below row 4.': 'Nước đầu Màn 28 đặt tím ở E6 tạo góc dưới phải. Cắt hồng sau cột 1 và cam dưới hàng 4.',
    'Check the top edge in the Level 29 walkthrough for an even split between green and pink. Leave A5 and the squares at the two ends of row 6 open for the cut pieces. Cut orange below row 2 and yellow after column 1.': 'Màn 29 chia đều cạnh trên cho xanh lục và hồng, chừa A5 và hai đầu hàng 6 cho mảnh cắt. Cắt cam dưới hàng 2 và vàng sau cột 1.',
    'The Level 30 solution ends with two vertical cuts that leave you holding opposite sides. Save the right of yellow and the left of coral. Cut yellow after column 2 and coral after column 3.': 'Màn 30 kết thúc bằng 2 nhát cắt dọc ngược chiều: giữ phần phải khối vàng (cắt sau cột 2) và phần trái khối đỏ san hô (cắt sau cột 3).',

    // Walkthrough level-1..30 prose & Q&A
    'Start with the purple rectangle in the lower right. The teal L runs down the left edge and turns at A4. Fill the gap above it with lime.': 'Bắt đầu với hình chữ nhật tím ở góc dưới phải. Chữ L xanh ngọc chạy dọc mép trái rồi rẽ ở A4. Lấp phần trống phía trên bằng xanh lá.',
    'How do I fit both L-shaped blocks?': 'Làm sao xếp vừa cả hai khối chữ L?',
    'Place the purple rectangle first. It leaves the entire top row open and two empty columns on the left. Teal needs the full height of the first column, so its short arm must land on B4. Lime then covers B1 through D1 and the two squares below B1.': 'Đặt hình chữ nhật tím trước để chừa nguyên hàng trên cùng và hai cột trái. Xanh ngọc cần toàn bộ chiều cao cột A nên chân phải quay sang B4; khi đó xanh lá lấp B1–D1 và hai ô dưới B1.',
    'The lime rectangle covers six squares on the right. Pink runs across the top row and down to A2. Keep five orange squares for the gap on the left.': 'Hình chữ nhật xanh lá phủ 6 ô bên phải. Hồng trải hết hàng trên và xuống A2. Giữ 5 ô cam cho khoảng trống bên trái.',
    'Which part of the orange block fits?': 'Phần nào của khối cam đặt vừa?',
    'Count down the orange block itself, including its narrow top row. The part above the third seam has five squares. Its single top square belongs at B2 and the wider base fills A3 through B4. The three-square scrap stays outside.': 'Đếm từ trên xuống trên chính khối cam (tính cả ô nhô hàng 1). Phần phía trên rãnh thứ 3 có 5 ô: ô đơn trên cùng vào B2, đế rộng phủ A3–B4. Mảnh thừa 3 ô bỏ ra ngoài.',
    'Keep the four-square strip on the left of the sky blue block. It fills column D from top to bottom.': 'Giữ dải 4 ô bên trái khối xanh da trời để lấp kín cột D từ trên xuống dưới.',
    'Why is the right column still empty?': 'Tại sao cột bên phải vẫn còn trống?',
    'The gap is four squares high and only one square wide. Swipe straight down the first seam of the enlarged sky blue piece. The left strip reaches from D1 to D4. Tap D2 to place it, even though the top of the strip lands on D1.': 'Khe trống cao 4 ô và rộng đúng 1 ô. Hãy vuốt thẳng dọc rãnh đầu tiên của khối xanh da trời rồi chạm D2 để đặt dải 4 ô từ D1 xuống D4.',
    'You need four pieces of four squares each. Save the top of the blue block for the last gap at A3.': 'Bạn cần 4 mảnh đều 4 ô. Giữ phần trên khối xanh dương cho ô trống cuối tại A3.',
    'Where does the blue square go?': 'Ô vuông xanh dương đặt vào đâu?',
    'The coral bar needs all of row 1. Leave the bottom-left 2 × 2 space clear by placing yellow against the right edge. The top half of the cut blue block fills A3, B3, A4 and B4 with a single tap at A3.': 'Thanh đỏ san hô cần toàn bộ hàng 1. Đặt vàng sát mép phải để chừa vuông 2×2 ở góc dưới trái; nửa trên khối xanh dương lấp A3, B3, A4, B4 chỉ với một chạm ở A3.',
    'Keep the left three columns of orange. Fit the raspberry strip across A4, B4 and C4 before adding orange.': 'Giữ 3 cột trái của khối cam. Đặt thanh đỏ mâm xôi qua A4, B4, C4 trước rồi mới đặt cam.',
    'Why is there a gap above raspberry?': 'Tại sao lại có khe trống phía trên khối đỏ mâm xôi?',
    'The orange piece steps down to the left. Its two top squares sit at C1 and D1, its middle pair at B2 and C2, and its last square reaches B3. Keep all five together when you cut. Raspberry covers A4 through C4.': 'Mảnh cam có bậc thang lệch sang trái: 2 ô đỉnh ở C1–D1, cặp giữa ở B2–C2 và ô cuối ở B3. Hãy giữ liền cả 5 ô khi cắt; đỏ mâm xôi lấp A4–C4.',
    'Count four rows down the coral block before cutting. Keep the five-square top piece for the left edge.': 'Đếm 4 hàng từ đỉnh khối đỏ san hô rồi cắt. Giữ mảnh 5 ô phía trên cho mép trái.',
    'How do I leave space for the coral piece?': 'Làm sao chừa chỗ cho mảnh đỏ san hô?',
    'Place yellow across B1, C1 and D1. Green starts one row lower, with its tip at C3. This leaves column A open all the way down and one extra square at B3. That is the exact outline of the top coral piece.': 'Đặt vàng phủ B1, C1, D1 và xanh lục thấp hơn một hàng với mũi ở C3. Nhờ đó toàn bộ cột A cùng ô B3 còn trống — khớp y hệt nửa trên khối đỏ san hô.',
    'The first 5 × 5 tray needs 25 squares. Start with seven teal squares and save the left part of coral for the bottom.': 'Khay 5×5 đầu tiên cần 25 ô. Bắt đầu với 7 ô xanh ngọc và giữ phần trái đỏ san hô cho phần đáy.',
    'How does coral fit under teal?': 'Đỏ san hô đặt dưới xanh ngọc như thế nào?',
    'The left part of coral forms a 3 × 2 rectangle across A4 to C5. If yellow reaches C4, check the tap target. It should be centered at C2 with the bottom tip on D4, just to the right of the rectangle.': 'Phần trái đỏ san hô tạo thành hình chữ nhật 3×2 từ A4 đến C5. Nếu khối vàng chạm vào C4, hãy đặt lại tâm vàng ở C2 để mũi dưới nằm ở D4.',
    'The two largest pieces go across the top, lime on the right and sky blue on the left. Save five teal squares for the last gap.': 'Hai khối lớn nhất đặt dọc cạnh trên: xanh lá bên phải, xanh da trời bên trái. Giữ 5 ô xanh ngọc cho khoảng trống cuối.',
    'How do I separate the two seven-square blocks?': 'Phân biệt hai khối 7 ô ra sao?',
    'Sky blue fills the top-left corner, including C2. Lime wraps around that square from above and below. Once both are in, the lower-left gap for teal is two squares wide in row 4 and three wide in row 5.': 'Xanh da trời lấp góc trên trái gồm cả ô C2, còn xanh lá ôm quanh ô đó từ trên và dưới. Khi đặt xong, góc dưới trái vừa khít 2 ô hàng 4 và 3 ô hàng 5 cho xanh ngọc.',
    'Keep the bottom of pink this time. Place the five-square blue block on the left before filling the pink gap at C4.': 'Lần này giữ nửa dưới khối hồng. Đặt khối xanh dương 5 ô ở bên trái trước khi điền phần hồng vào C4.',
    'Which pink piece should I keep?': 'Nên giữ nửa hồng nào?',
    'Count the squares on either side of the cut. The bottom piece has seven. It covers C4 through E4 and B5 through E5. The blue piece needs B4, so the fourth row of pink must start one square farther right than the fifth.': 'Đếm số ô ở hai bên đường cắt: nửa dưới có 7 ô phủ C4–E4 và B5–E5. Khối xanh dương cần ô B4 nên hàng 4 của mảnh hồng phải lùi vào 1 ô so với hàng 5.',
    'Cut off the top row of lime. The bottom part will cover six squares, including the top-left corner of the tray.': 'Cắt bỏ hàng trên cùng của xanh lá. Nửa dưới phủ 6 ô bao gồm cả góc trên trái của khay.',
    'Why does the lime piece miss A1?': 'Tại sao mảnh xanh lá bị hụt ở A1?',
    'The lime piece needs the first four squares across the top, plus A2 and D2. Blue occupies the top-right corner and reaches across B2 and C2. Leave both ends of that pair open for the two lime tips.': 'Xanh lá cần 4 ô đầu hàng trên cùng cộng thêm A2 và D2. Khối xanh dương chiếm góc trên phải và B2–C2 nên phải chừa hai đầu cho hai chân của xanh lá.',
    'Separate the first column of purple. Keep the right piece and wait until yellow is in the top-left corner to place it.': 'Tách cột đầu tiên của khối tím. Giữ nửa bên phải và đợi đặt xong khối vàng ở góc trên trái mới đặt tím.',
    'How do I tell which purple piece to save?': 'Làm sao biết giữ phần tím nào?',
    'The small strip on the left has only two squares. Save the five-square right part. Its top square sits at A3 and its 2 × 2 base fills A4 through B5. If B3 is empty, check that teal was placed at B2.': 'Dải nhỏ bên trái chỉ có 2 ô; hãy giữ phần 5 ô bên phải với đỉnh ở A3 và đế 2×2 ở A4–B5. Nếu B3 bị trống, kiểm tra lại xanh ngọc ở B2.',
    'Keep the top two rows of lilac. The orange and raspberry blocks share the left edge, with orange below raspberry.': 'Giữ 2 hàng trên của tím nhạt. Cam và đỏ mâm xôi chia sẻ mép trái, cam nằm dưới đỏ mâm xôi.',
    'Why is one lilac square left over?': 'Tại sao lại dư 1 ô tím nhạt?',
    'The single square below the cut belongs in the bin after the tray is full. The other five squares run from B1 through E1 with one at C2. Leave A1 for raspberry and the right edge below E1 for lime.': 'Ô đơn nằm dưới đường cắt là phần thừa bỏ thùng rác. 5 ô còn lại chạy từ B1–E1 và thêm C2; chừa A1 cho đỏ mâm xôi và mép phải dưới E1 cho xanh lá.',
    'This 6 × 6 tray takes two cuts. Keep the bottom of yellow and the left of coral. Three seven-square blocks cover 21 squares before you place pink.': 'Khay 6×6 này cần 2 nhát cắt: giữ nửa dưới của vàng và nửa trái của đỏ san hô. Ba khối 7 ô đầu lấp 21 ô trước khi đặt hồng.',
    'How do I use both cuts on the first 6×6 board?': 'Dùng cả 2 nhát cắt ở bàn 6×6 đầu tiên ra sao?',
    'Cut yellow horizontally and coral vertically. Keep the six-square bottom of yellow and the five-square left side of coral. After placing the four whole blocks, the counter should read 25/36. Yellow adds six and coral fills the last five.': 'Cắt ngang vàng (giữ 6 ô dưới) và cắt dọc đỏ san hô (giữ 5 ô trái). Sau 4 khối nguyên bộ đếm là 25/36; vàng thêm 6 và đỏ san hô lấp nốt 5 ô.',
    'Both cuts run horizontally. Keep the top of teal and the bottom of green. They meet between D1 and E1.': 'Cả hai nhát cắt đều nằm ngang: giữ nửa trên xanh ngọc và nửa dưới xanh lục; hai mảnh chạm nhau giữa D1 và E1.',
    'Do I keep the same side of both cuts?': 'Có giữ cùng một phía ở cả hai nhát cắt không?',
    'Keep opposite sides. The top of teal covers D1 and three squares across row 2. The bottom of green starts at E1 and runs down the right edge to F3. Each cut leaves one square outside the board.': 'Giữ hai phía ngược nhau: phần trên xanh ngọc phủ D1 và 3 ô hàng 2; phần dưới xanh lục bắt đầu ở E1 và chạy xuống F3. Mỗi nhát cắt bỏ 1 ô thừa.',
    'Save seven squares of yellow and four of orange. Fill the two rightmost columns with sky blue above raspberry.': 'Giữ 7 ô vàng và 4 ô cam. Lấp hai cột phải cùng bằng xanh da trời phía trên đỏ mâm xôi.',
    'How do I separate the orange and yellow gaps?': 'Phân biệt khe của cam và vàng thế nào?',
    'Look at column D. Orange runs from D1 to D3, directly above yellow at D4, D5 and D6. Yellow also reaches C3, so placing it at C4 leaves a four-square pocket above it for the orange piece.': 'Quan sát cột D: cam chạy từ D1–D3 ngay trên vàng ở D4–D6. Vàng còn vươn tới C3 nên đặt ở C4 sẽ chừa hốc 4 ô phía trên cho mảnh cam.',
    'Five whole blocks cover 36 squares. Keep the lower green piece and the right side of pink for the last 13.': 'Năm khối nguyên lấp 36 ô. Giữ phần dưới xanh lục và phần phải hồng cho 13 ô cuối.',
    'Why does pink need room on both sides of E4?': 'Tại sao khối hồng cần chỗ ở cả hai bên E4?',
    'Trace column E. Green takes E1 and teal takes E6 and E7. Pink runs down the four squares in between, with a crossbar from D4 to F4. If the crossbar catches on green, check that green starts at E1 and leaves E2 open.': 'Theo dõi cột E: xanh lục chiếm E1, xanh ngọc chiếm E6–E7. Hồng chạy qua 4 ô giữa với thanh ngang D4–F4. Nếu bị vướng, hãy kiểm tra xanh lục ở E1 có chừa E2 không.',
    'Cut both blocks from top to bottom. Save the wider lime cap for the top and the skinny pink strip for the right edge.': 'Cắt dọc cả hai khối: giữ phần mũ xanh lá rộng cho phía trên và dải hồng mảnh cho cạnh phải.',
    'How far down should pink reach?': 'Khối hồng kéo xuống sâu đến đâu?',
    'Follow the right rim from G1 to G5. The pink strip bends left into F5 just above the coral base. A gap at G6 belongs to coral, so leave pink where it is and check the E6 tap.': 'Dọc theo mép phải từ G1 đến G5 rồi rẽ trái vào F5 ngay trên chân đỏ san hô. Ô G6 là của đỏ san hô nên hãy giữ nguyên hồng và kiểm tra bước chạm E6.',
    'Use the same seam on two different shapes. The lilac top has seven squares. The coral top has only four.': 'Cắt cùng hàng số 3 trên hai khối khác nhau: nửa trên tím nhạt có 7 ô, nửa trên đỏ san hô chỉ có 4 ô.',
    'Which corner takes the smaller offcut?': 'Góc nào nhận mảnh nhỏ hơn?',
    'Look for a short L in the bottom right. Coral fills G5, G6, G7 and F7. The other corner has a single lilac square at B3 below a rectangle that spans A1 to C2.': 'Tìm chữ L ngắn ở góc dưới phải — đỏ san hô lấp G5, G6, G7, F7. Góc trên trái có tím nhạt phủ A1–C2 và thêm ô B3.',
    'The board shrinks to 5 × 5. Save the sky blue square until the counter reads 21/25.': 'Bàn cờ thu nhỏ còn 5×5. Giữ hình vuông 2×2 xanh da trời tới khi bộ đếm đạt 21/25.',
    'How can I check the last four spaces?': 'Kiểm tra 4 ô cuối bằng cách nào?',
    'The opening should be a perfect square at A1, B1, A2 and B2. Raspberry borders it on the right at C1 and C2. If one of the four spaces is missing, check the green block along row 3 before cutting again.': 'Khoảng trống phải là hình vuông 2×2 hoàn hảo ở A1, B1, A2, B2, giáp đỏ mâm xôi ở C1–C2. Nếu thiếu ô, hãy kiểm tra khối xanh lục dọc hàng 3.',
    'Both cuts leave seven useful squares. Set the five whole pieces first and look for a 14-square opening at the top.': 'Cả hai nhát cắt đều giữ 7 ô. Đặt 5 khối nguyên trước rồi tìm khoảng trống 14 ô ở phần trên.',
    'Where do blue and lilac meet?': 'Xanh dương và tím nhạt tiếp giáp ở đâu?',
    'Blue runs across C1 through G1 and bends down into F2 and G2. Lilac has a single square at B1 and a long arm from B2 through E2. The two pieces touch along the top edge, but only blue reaches the right wall.': 'Xanh dương chạy từ C1–G1 rồi gập xuống F2–G2. Tím nhạt có ô đơn ở B1 và cánh tay dài B2–E2; hai mảnh chạm nhau ở cạnh trên nhưng chỉ xanh dương chạm tường phải.',
    'From Level 20, pause to enter the bin. You can also stay upstairs and continue the main puzzle.': 'Từ Màn 20, bấm Tạm dừng để xuống thùng rác, hoặc tiếp tục chơi các màn chính ở trên.',
    'For Level 21, cut blue after column 1 and keep the right side. Cut teal below row 1 and keep the bottom. Place yellow at E3, then green at B1.': 'Ở Màn 21, cắt xanh dương sau cột 1 (giữ bên phải) và cắt xanh ngọc dưới hàng 1 (giữ bên dưới). Đặt vàng ở E3 rồi xanh lục ở B1.',
    'Why does the bottom row still have a gap?': 'Tại sao hàng cuối vẫn bị hở?',
    'Check the lower left corner. The long edge of teal should run from A6 to D6. If you kept the thin top strip, undo the cut and save the larger piece below it.': 'Kiểm tra góc dưới trái: cạnh dài của xanh ngọc phải chạy từ A6 đến D6. Nếu bạn giữ nhầm dải mỏng phía trên, hãy hoàn tác và giữ phần lớn bên dưới.',
    'How can I tell if the first four pieces fit?': 'Làm sao biết 4 khối đầu đã đặt đúng?',
    'Yellow, green, lilac and lime should cover 22 of the 36 squares. The two pieces you cut each cover seven. Blue goes at B4 before teal goes at D6.': 'Vàng, xanh lục, tím nhạt và xanh lá phải lấp 22/36 ô. Hai mảnh cắt mỗi mảnh 7 ô: đặt xanh dương ở B4 trước rồi xanh ngọc ở D6.',
    'Count columns from the left and rows from the top. A1 is the upper left. Use the enlarged block to count a cut and the tray to find a tap target.': 'Đếm cột từ trái sang và hàng từ trên xuống (A1 ở góc trên trái). Đếm vạch cắt trên khối phóng to và xem vị trí chạm trên khay.',
    'Level 22 uses the same cut twice. Count three rows down on teal and pink, cut across each block and keep both upper pieces. Place green at F4 first.': 'Màn 22 dùng cùng một kiểu cắt hai lần: đếm 3 hàng từ trên xuống ở cả xanh ngọc và hồng rồi cắt ngang, giữ cả hai nửa trên. Đặt xanh lục ở F4 trước.',
    'Do green and lime go on the same side?': 'Xanh lục và xanh lá có nằm cùng phía không?',
    'Lime wraps around the top left corner at B1. Green hugs the right wall at F4. Both cover eight squares, but only green can reach G7 from that position.': 'Xanh lá ôm góc trên trái ở B1, còn xanh lục áp sát tường phải ở F4; chỉ xanh lục mới chạm tới G7 từ vị trí này.',
    'Where do the two cut pieces meet?': 'Hai mảnh cắt gặp nhau ở đâu?',
    'Teal at E2 reaches down to E3, right beside the pink square at D3. The rest of pink curls under lime. Tap C4 to place it.': 'Xanh ngọc ở E2 vươn xuống E3, ngay cạnh ô hồng ở D3. Phần còn lại của hồng cuộn dưới xanh lá — chạm C4 để đặt.',
    'On Level 23, cut blue after column 2 and keep the three squares on the left. Place yellow at B4, green at D4, lilac at C2 and sky blue at A1. Finish at B2.': 'Ở Màn 23, cắt xanh dương sau cột 2 và giữ 3 ô bên trái. Đặt vàng ở B4, xanh lục ở D4, tím nhạt ở C2, xanh da trời ở A1 và kết thúc ở B2.',
    'Which blue block goes in the top left?': 'Khối xanh nào đặt ở góc trên trái?',
    'Use the whole sky blue block at A1. Its long edge covers A1 through C1. The darker blue corner belongs one row lower.': 'Dùng cả khối xanh da trời tại A1 (cạnh dài phủ A1–C1). Góc xanh dương đậm nằm thấp hơn 1 hàng.',
    'What should be empty before the last move?': 'Trước nước cuối cần chừa trống hình gì?',
    'Look for three squares in an L shape at B2, A3 and B3. If you see a straight line, check the position of lilac before cutting again.': 'Phải còn 3 ô hình chữ L tại B2, A3, B3. Nếu thấy thành hàng thẳng, hãy kiểm tra lại vị trí tím nhạt.',
    'Cut blue after column 4 and lime after column 1 on Level 24. Keep the left side of blue and the right side of lime. Start with pink at D5.': 'Màn 24 cắt xanh dương sau cột 4 (giữ bên trái) và cắt xanh lá sau cột 1 (giữ bên phải). Bắt đầu bằng hồng tại D5.',
    'How do I make the narrow strip on the left?': 'Tạo dải hẹp bên trái bằng cách nào?',
    'The right piece of lime is one square wide and five tall. Tap A4 to run it down column A from A3 through A7.': 'Phần bên phải của xanh lá rộng 1 ô, cao 5 ô — chạm A4 để đặt dọc cột A từ A3 đến A7.',
    'Why won’t the last blue piece fit?': 'Tại sao mảnh xanh dương cuối không vừa?',
    'Check the top two rows. Blue needs C1–E1 and C2–F2. If orange has taken F2, move it back to F3. Then tap E2 with the seven-square blue piece.': 'Kiểm tra 2 hàng trên cùng: xanh dương cần C1–E1 và C2–F2. Nếu cam đè lên F2, hãy đặt lại ở F3 rồi chạm E2 để đặt mảnh xanh dương 7 ô.',
    'Level 25 returns to a 4×4 tray. Cut pink below row 3 and keep the top. Tap B1 for teal, C2 for orange and C4 for pink.': 'Màn 25 quay về khay 4×4. Cắt hồng dưới hàng 3 và giữ phần trên. Chạm B1 cho xanh ngọc, C2 cho cam và C4 cho hồng.',
    'Did I lose my progress when the board shrank?': 'Bàn cờ nhỏ lại có bị mất tiến trình không?',
    'A smaller tray is part of this level. Check the number at the top of the game. If it says 25, you’re still on the right board.': 'Khay nhỏ hơn là thiết kế riêng của màn này. Chỉ cần số màn phía trên ghi 25 là bạn vẫn đang đi đúng tiến trình.',
    'Which six squares should I leave for pink?': 'Chừa 6 ô nào cho khối hồng?',
    'Keep the bottom row open, plus A2 and A3. The long edge of pink covers all four bottom squares, and its short arm reaches up the left side.': 'Giữ trống toàn bộ hàng đáy cùng A2 và A3 để cạnh dài của hồng lấp 4 ô đáy và nhánh ngắn vươn lên mép trái.',
    'Follow the blue hook along the top and down the right wall. It covers E1 through E4, leaving E5 for teal.': 'Lần theo móc xanh dương dọc cạnh trên và tường phải (E1–E4, chừa E5 cho xanh ngọc).',
    'The two blues have different jobs. Dark blue makes the roof and the right wall. Sky blue starts much lower at B4 and runs down to the left corner.': 'Hai khối xanh khác nhiệm vụ: xanh dương đậm làm phần mái và tường phải, còn xanh da trời bắt đầu thấp hơn ở B4 xuống góc trái.',
    'Why does lime miss D2?': 'Tại sao xanh lá bị lệch ở D2?',
    'The tap square sits inside the bend. Leave B2, C2, D2 and D3 empty. If B2 is covered, check the purple piece on the left.': 'Điểm chạm nằm ở phần gấp khúc: chừa trống B2, C2, D2, D3. Nếu B2 bị che, kiểm tra lại khối tím bên trái.',
    'Build from opposite corners. Coral reaches A7, while purple wraps around A1. Orange then runs across the remaining five bottom squares.': 'Xếp từ hai góc đối diện: đỏ san hô vươn tới A7, tím ôm góc A1, sau đó cam chạy ngang 5 ô đáy còn lại.',
    'Leave a step in the yellow gap. Its highest square is F4. A flat strip along row 6 cannot reach that notch.': 'Chừa bậc thang ở khe vàng (ô cao nhất là F4); dải phẳng hàng 6 sẽ không với tới ô này.',
    'Why do I need the bottom of blue?': 'Tại sao cần giữ phần dưới của khối xanh dương?',
    'The top right needs a solid two-row rectangle. After the cut, the six cells below the line fill E1 through G2.': 'Góc trên phải cần hình chữ nhật đặc 2 hàng (6 ô E1–G2) nên phải giữ phần bên dưới nét cắt.',
    'Purple makes the lower right corner. Look for its arm extending left to D6. It stops one row above the last orange tap.': 'Khối tím tạo góc dưới phải với nhánh vươn sang D6, dừng ngay phía trên vị trí chạm cuối của cam.',
    'Check the left wall before either cut piece goes in. Blue occupies A1 through A4 and teal occupies A5 through A7.': 'Kiểm tra tường trái trước khi đặt hai mảnh cắt: xanh dương chiếm A1–A4 và xanh ngọc chiếm A5–A7.',
    'Where does the thin pink edge go?': 'Cạnh hồng mảnh đặt ở đâu?',
    'Keep the right side. It reaches B4 on the left and D1 at the top. Tap D2 once blue and teal are against the left edge.': 'Giữ nửa bên phải: vươn tới B4 bên trái và D1 ở trên cùng. Chạm D2 sau khi xanh dương và xanh ngọc đã áp tường trái.',
    'Green and pink divide the top edge evenly. Leave A5 and the squares at the two ends of row 6 open for the cut pieces.': 'Xanh lục và hồng chia đều cạnh trên. Chừa trống A5 cùng hai đầu hàng 6 cho các mảnh cắt.',
    'Use the two upper corners as a checkpoint. If green or pink crosses the middle of the top row, undo that placement before cutting again.': 'Dùng hai góc trên làm mốc: nếu xanh lục hoặc hồng vượt qua giữa hàng trên cùng, hãy hoàn tác trước khi cắt.',
    'Why is the last row split?': 'Tại sao hàng cuối lại bị chia đôi?',
    'Orange takes A6 through C6. Purple already owns D6. Yellow turns up the right edge from E6 and F6 to F4.': 'Cam chiếm A6–C6, tím đã giữ D6, còn vàng uốn lên mép phải từ E6, F6 tới F4.',
    'Both cuts run vertically, but the useful pieces face opposite ways. Save the right of yellow and the left of coral.': 'Cả hai nhát cắt đều dọc nhưng giữ hai phía ngược nhau: lấy bên phải của vàng và bên trái của đỏ san hô.',
    'Place the tall orange block against the left wall. Its two columns fill A1 through B4 and leave the two bottom rows untouched.': 'Đặt khối cam cao sát tường trái (phủ A1–B4, chừa nguyên hai hàng đáy).',
    'Where does the coral rectangle fit?': 'Hình chữ nhật đỏ san hô đặt vừa ở đâu?',
    'Reserve A6 through C7. If lime reaches the bottom, lift it and tap C4. Lime should end on the fifth row.': 'Chừa trống A6–C7. Nếu xanh lá chạm tới đáy, hãy nhấc lên và chạm C4 để xanh lá dừng ở hàng 5.',

    // Cut guide 43 blurbs
    'No cuts. Use purple, teal and lime.': 'Không cần cắt. Dùng khối tím, xanh ngọc và xanh lá.',
    'The scissors first appear on Level 2. For this board, place purple in the lower right, slide teal down the left edge and fit lime across the top. Put the other two blocks in the bin.': 'Cây kéo xuất hiện từ Màn 2. Ở màn này, đặt tím ở góc dưới phải, xanh ngọc dọc mép trái và xanh lá ngang cạnh trên rồi bỏ 2 khối còn lại vào thùng rác.',
    'Find the lone square at the very top and count it as row one. The cut goes under the second wide row. Look for a five-square piece with one square sticking up.': 'Tính ô đơn trên đỉnh là hàng 1, cắt dưới hàng rộng thứ 2 để giữ mảnh 5 ô có 1 ô nhô ở trên.',
    'Follow the tall straight edge down the left side. Cut just to its right so the entire four-square strip comes away intact. It should fill the last column of the tray.': 'Theo mép thẳng dài bên trái rồi cắt ngay bên phải nó để lấy trọn dải thẳng 4 ô lấp đầy cột cuối.',
    'Look for two matching pairs of blue squares stacked together at the top left. Slide under that square. If you kept a bent piece, switch to the other half.': 'Tìm khối vuông 2×2 ở góc trên trái của khối xanh dương và vuốt ngang ngay bên dưới nó.',
    'Count across the full width, starting at the far left of the second row. The split crosses the top bar and leaves the small foot attached to your piece.': 'Đếm từ mép trái hàng thứ 2 qua 3 cột rồi cắt dọc để giữ phần chân nhỏ bên trái.',
    'Leave the little arm on the right attached to the tall stem. Swipe just above the two squares at the base. The piece you save should still stand four rows high.': 'Giữ nhánh nhỏ bên phải liền với thân cao, vuốt ngang ngay trên 2 ô đáy để mảnh giữ lại cao 4 hàng.',
    'Find the short tail hanging down on the right. A vertical swipe separates it with the square above it. Your half should be three squares wide and two high.': 'Tìm đuôi ngắn thòng xuống bên phải và cắt dọc tách bỏ nó, giữ nửa trái rộng 3 ô cao 2 ô.',
    'Use the widest row as your guide. Drag just below it, leaving both squares in the first row attached. The result looks like a small step on the right.': 'Lấy hàng rộng nhất làm mốc và vuốt ngay dưới nó, giữ cả hai ô ở hàng đầu tiên.',
    'Start at the narrow tip and count two rows down. The three squares above the line are spare. Look for a wide base of four squares with three more on top.': 'Đếm từ mũi nhọn xuống 2 hàng rồi cắt bỏ 3 ô phía trên, giữ phần đế rộng 7 ô bên dưới.',
    'Slice just under the three squares across the top. Keep the long bar below with a square hanging from each end. Those ends point down on the tray.': 'Cắt ngay dưới 3 ô hàng trên cùng, giữ thanh dài có hai đầu quay xuống phía dưới.',
    'Take off the pair stacked on the far left. A single square should still stick up above the four-square base of the piece you want.': 'Cắt bỏ 2 ô xếp chồng ngoài cùng bên trái, giữ phần bên phải có 1 ô nhô trên đế 4 ô.',
    'Trace the short stem down from the bar of four. Take off only its lowest square. The first square below the bar stays on the tray piece.': 'Lần theo chân ngắn dưới thanh 4 ô và chỉ cắt bỏ duy nhất ô thấp nhất ở đáy.',
    'The first row is a single square at the very top of the yellow stem. Remove just that tip. Another single square should still rise above the broad middle row.': 'Hàng 1 chỉ là 1 ô đỉnh của cuống vàng — cắt bỏ đúng chóp đó.',
    'Keep the single square at the top left. Run the blade down just before the two stacked squares on the far right to leave a four-row piece.': 'Giữ ô đơn trên cùng bên trái và cắt dọc ngay trước cột 2 ô ngoài cùng bên phải.',
    'Look at the long leg hanging down on the left. Trim the last square off that leg. The single square above the wide row must stay attached.': 'Cắt bỏ ô cuối cùng của chân dài bên trái, giữ nguyên ô đơn phía trên hàng rộng.',
    'Ignore the empty space at the upper left when you count rows. Cut away the top right square to leave a three-square column with one square sticking out to the left.': 'Đếm cả phần trống góc trên trái rồi cắt bỏ ô trên cùng bên phải để còn cột 3 ô có 1 ô thò sang trái.',
    'Start at the pair of squares across the top. Keep that pair and the next two squares below it. Only the very last square drops off.': 'Giữ cặp ô hàng trên cùng và hai ô nối tiếp bên dưới, chỉ cắt bỏ ô cuối cùng ở đáy.',
    'Follow the zigzag down to its lowest row. The fourth column contains just one square. Slice it away vertically, leaving seven connected squares on the left.': 'Lần theo đường zic-zắc xuống hàng đáy rồi cắt dọc bỏ ô đơn ở cột thứ 4, giữ 7 ô bên trái.',
    'The short bar at the top has two squares. Remove both in one horizontal swipe. The wider row of three should now be the top edge of the saved piece.': 'Cắt ngang bỏ thanh 2 ô trên cùng để hàng rộng 3 ô trở thành cạnh trên mới.',
    'Find the long horizontal bar in row three. Cut off the single square at its far left. The tall stem running through the bar belongs on the board.': 'Tìm thanh ngang dài ở hàng 3 và cắt dọc bỏ ô đơn ngoài cùng bên trái.',
    'The narrow top square belongs to the middle column. Keep it together with the foot on the bottom left. The straight strip on the right is spare.': 'Giữ phần đỉnh giữa cùng chân bên trái; dải thẳng bên phải là phần thừa.',
    'Count across the longer bottom row. Swipe just before its last square. The upper row still has three squares, and the lower one now has four.': 'Đếm dọc hàng đáy dài hơn và cắt ngay trước ô cuối cùng bên phải để giữ 7 ô bên trái.',
    'Start with the solid rectangle at the top. Keep the single square directly underneath its middle as well. The three squares further down can go in the bin.': 'Giữ hình chữ nhật đặc phía trên cùng ô đơn ngay dưới phần giữa của nó, bỏ 3 ô phía dưới.',
    'Follow the slim stem to the row that widens to two squares. Cut immediately below that pair. The four squares above the seam belong at the bottom of the tray.': 'Lần theo thân mảnh đến hàng mở rộng thành 2 ô rồi cắt ngay bên dưới cặp ô đó.',
    'Make the vertical cut beside the tall column on the left. You want the compact two-by-two square on the right, even though the other piece also has four squares.': 'Cắt dọc sát cột cao bên trái để lấy hình vuông gọn 2×2 bên phải.',
    'Use the row of five as a ruler. Cut before its last square. The three squares in the far right column should come away together.': 'Lấy hàng 5 ô làm thước, cắt dọc trước ô cuối cùng để tách bỏ 3 ô cột ngoài cùng bên phải.',
    'Keep the whole top row of five and the pair underneath its right end. Cut off the single square dangling below that pair to finish the last piece.': 'Giữ trọn hàng 5 ô trên cùng và cặp ô dưới đầu phải, cắt bỏ ô đơn thòng xuống dưới.',

    // Bin 1..10 & Top Solutions 2026 descriptions
    'You can save seven blocks in Bin 1 without using the scissors. Start with blue at A5 and orange at A1. Teal fits the notch on the right at E3.': 'Bạn có thể cứu 7 khối ở Thùng rác 1 mà không cần kéo: bắt đầu với xanh dương tại A5, cam tại A1 và xanh ngọc ôm khe bên phải tại E3.',
    'Where do I count from if the tray has holes?': 'Khuôn bị khuyết lỗ thì đếm tọa độ từ đâu?',
    'Start at A1 in the upper left. Count every row and column, including damaged squares. Blue lands at A5 even though A3 is blocked.': 'Vẫn bắt đầu từ A1 ở góc trên trái và đếm đủ mọi hàng cột kể cả ô bị hỏng. Vì thế xanh dương vẫn đặt tại A5 dù A3 bị khóa.',
    'Do the three leftover pieces have to go in the bin?': 'Ba mảnh còn lại có cần bỏ vào thùng rác không?',
    'Leave them on the rack. Once all 28 usable squares are covered with seven different blocks, the game saves the tile automatically.': 'Cứ để nguyên ngoài khay. Khi lấp đủ 28 ô lành bằng 7 khối khác nhau, màn tự động hoàn thành.',
    'For the 7×7 version of Bin 2, use ten blocks. Tap C2 for sky blue. Leave the purple staircase for last. Cut below row 2 and fit its bottom pair at D1.': 'Bản 7×7 của Thùng rác 2 dùng 10 khối: chạm C2 đặt xanh da trời, chừa bậc thang tím đến cuối rồi cắt dưới hàng 2 để đặt cặp đáy vào D1.',
    'Which purple block should I cut?': 'Nên cắt khối tím nào?',
    'Pick the staircase with five squares, three rows high and three columns wide. Its bottom row breaks off as a horizontal pair for D1 and E1.': 'Chọn khối bậc thang 5 ô (cao 3 rộng 3); hàng đáy của nó tách thành cặp ngang 2 ô vừa khít D1 và E1.',
    'Why won’t lime fit at F2?': 'Tại sao xanh lá không vừa ở F2?',
    'There are two lime pieces. Choose the small elbow with three squares. It covers F2, G2 and G3. Leave the long piece on the rack.': 'Có hai khối xanh lá — hãy chọn khối góc nhỏ 3 ô (phủ F2, G2, G3) và để khối dài bên ngoài.',
    'Bin 2 on an older save uses an eight-block 6×6 mold. A1 is missing. Start with teal at C1, then cut blue after column 1 and fit the left strip at F2.': 'Thùng rác 2 ở bản lưu cũ dùng khuôn 6×6 gồm 8 khối (khuyết A1). Đặt xanh ngọc ở C1, cắt xanh dương sau cột 1 và đặt dải trái ở F2.',
    'Why is there no purple staircase?': 'Tại sao không thấy khối bậc thang tím?',
    'The purple staircase belongs to the 7×7 version. This board needs a three-square blue strip down the far right.': 'Bậc thang tím chỉ có ở bản 7×7; bàn 6×6 này cần dải xanh dương 3 ô dọc mép phải.',
    'Where do the last two blocks go?': 'Hai khối cuối đặt ở đâu?',
    'Green covers the bottom left at A6. The blue strip goes at F2 and reaches from the top edge through F3.': 'Xanh lục lấp góc dưới trái tại A6, còn dải xanh dương đặt ở F2 chạy từ cạnh trên xuống F3.',
    'On the current Bin 3 board, A1 is missing. Tap the teal bar at C1 and keep the right edge free. Cut blue after column 1 and place the left strip at F2.': 'Bản mới của Thùng rác 3 bị khuyết A1. Đặt thanh xanh ngọc ở C1, chừa trống mép phải, cắt xanh dương sau cột 1 rồi đặt dải trái tại F2.',
    'Why do I tap C1 if the bar starts at B1?': 'Sao thanh bắt đầu từ B1 lại chạm vào C1?',
    'C1 is the tap target in the middle of the bar. The three squares cover B1, C1 and D1. The missing A1 still counts as the first column.': 'C1 là tâm của thanh ngang gồm 3 ô B1, C1, D1; ô A1 bị khuyết vẫn được tính là cột 1.',
    'How do I close the right side?': 'Lấp cạnh bên phải như thế nào?',
    'The vertical gap runs from F1 to F3. Use the three squares from the left of blue. Leave the other two squares on the rack.': 'Khe dọc kéo dài từ F1 đến F3 — dùng dải 3 ô bên trái của khối xanh dương và để 2 ô còn lại ngoài khay.',
    'Earlier Bin 3 has an open A1 and a blocked A2. Use seven blocks, starting with coral at A3. Cut yellow below row 2 and place the upper corner at A1.': 'Thùng rác 3 bản cũ mở A1 và khóa A2. Dùng 7 khối bắt đầu với đỏ san hô ở A3, cắt vàng dưới hàng 2 và đặt góc trên ở A1.',
    'How do I recognize this board?': 'Nhận biết bố cục này thế nào?',
    'Look at the top row. The two spaces on the far right are missing, and the blue strip fits across B6 through D6.': 'Nhìn hàng trên cùng thấy thiếu 2 ô ngoài cùng bên phải và thanh xanh dương nằm ngang B6–D6.',
    'Where should I use my one cut?': 'Dùng 1 lượt cắt duy nhất ở đâu?',
    'Wait until the lilac corner is at E2. The three open squares at A1, B1 and B2 match the top of yellow.': 'Chờ đặt xong tím nhạt ở E2; 3 ô trống A1, B1, B2 vừa khít phần trên khối vàng.',
    'On the current Bin 4 board, A2 is blocked. Start with coral at A3. Fit blue at C6 and lilac at E2, then cut yellow below row 2. Its top piece goes at A1.': 'Thùng rác 4 bản mới khóa ô A2. Đặt đỏ san hô tại A3, xanh dương tại C6, tím nhạt tại E2 rồi cắt vàng dưới hàng 2 để đặt góc trên vào A1.',
    'Do I need to cut the blue strip?': 'Có cần cắt thanh xanh dương không?',
    'It’s already the right size. Tap C6 and the strip covers B6, C6 and D6. Save your one cut for yellow.': 'Nó đã vừa sẵn — chạm C6 để phủ B6–D6 và dành lượt cắt cho khối vàng.',
    'What should the upper left corner look like?': 'Góc trên trái phải chừa hình gì?',
    'Leave A1, B1 and B2 open for yellow. A2 is blocked, so the final piece bends to the right.': 'Chừa trống A1, B1, B2 cho vàng vì A2 bị khóa nên mảnh cuối gập sang phải.',
    'The earlier Bin 4 layout has room for purple at A1 and coral at E5. Save orange for the eighth block. Cut after column 2 and tap D1 with the left piece.': 'Thùng rác 4 bản cũ có chỗ cho tím ở A1 và đỏ san hô ở E5. Dành cam đến cuối, cắt sau cột 2 và chạm D1 đặt phần trái.',
    'How can I tell this layout from the seven-block version?': 'Phân biệt bố cục này với bản 7 khối ra sao?',
    'The counter asks for eight blocks. On this board A2 is usable, so purple can wrap around the upper left corner.': 'Bộ đếm yêu cầu 8 khối và ô A2 dùng được để tím ôm quanh góc trên trái.',
    'What goes between purple and blue?': 'Giữa tím và xanh dương đặt khối gì?',
    'A short orange bar fills C1 and D1. If only one space is open, check that blue is centered on E2.': 'Thanh cam ngắn 2 ô lấp C1 và D1. Nếu chỉ thấy hở 1 ô, hãy kiểm tra lại xanh dương có đang ở tâm E2 không.',
    'If A1 is open on Bin 5, put purple there, coral at E5 and teal at A4. Cut orange after column 2. Tap D1 to fit the left pair between purple and blue.': 'Nếu A1 trống ở Thùng rác 5, đặt tím tại đó, đỏ san hô ở E5 và xanh ngọc ở A4. Cắt cam sau cột 2 rồi chạm D1 đặt cặp trái giữa tím và xanh dương.',
    'Which gap should I leave for orange?': 'Chừa khe nào cho khối cam?',
    'Keep C1 and D1 open. Purple covers A1 and B1, and blue reaches E1 from E2. The last cell in that row is outside the mold.': 'Giữ trống C1 và D1. Tím phủ A1–B1 còn xanh dương vươn tới E1 từ E2.',
    'My purple piece fits the bottom left. Is that right?': 'Khối tím của tôi vừa ở góc dưới trái, có đúng không?',
    'Check A1. If that corner is missing and the purple piece fits at A6, select Different board above. The earlier layout finishes with raspberry.': 'Kiểm tra A1: nếu góc đó bị khuyết và tím vừa ở A6, hãy chọn Bàn cờ khác ở phía trên (bố cục cũ kết thúc bằng đỏ mâm xôi).',
    'Earlier Bin 5 has a missing upper left corner. Start purple at A6 and green at C5. Cut raspberry after column 1 and tap E3 with the right piece.': 'Thùng rác 5 bản cũ bị khuyết góc trên trái. Đặt tím ở A6 và xanh lục ở C5, cắt đỏ mâm xôi sau cột 1 rồi chạm E3 đặt phần phải.',
    'Where does the pink strip go?': 'Dải hồng đặt vào đâu?',
    'Use the three-square vertical strip at A3. It sits above purple, covering A2, A3 and A4.': 'Đặt dải dọc 3 ô ở A3 ngay phía trên tím (phủ A2, A3, A4).',
    'How do I finish the notch on the right?': 'Lấp góc khuyết bên phải ra sao?',
    'Save E3, F3 and F2 for raspberry. The three squares from the right side of the cut fit around the sky blue piece.': 'Chừa E3, F3, F2 cho phần phải của đỏ mâm xôi ôm quanh khối xanh da trời.',
    'Look for the two missing top corners. Purple hooks around the lower left, and the pink strip sits immediately above it.': 'Tìm hai góc trên bị khuyết: tím móc quanh góc dưới trái và dải hồng nằm ngay phía trên nó.',
    'A2 through A4 belong to the same pink strip. If it sits on the bottom edge, put purple back at A6 first.': 'A2–A4 là vị trí của dải hồng; nếu bạn lỡ đặt nó ở đáy, hãy chuyển tím về A6 trước.',
    'Where does the last raspberry piece go?': 'Mảnh đỏ mâm xôi cuối đặt ở đâu?',
    'Tap E3. The short arm reaches up to F2 and the other two cells fill E3 and F3.': 'Chạm E3 để nhánh ngắn hướng lên F2 và hai ô còn lại lấp E3, F3.',
    'The orange base rests on row 6 and turns down at E7. Leave the three cells at B7 through D7 free for sky blue.': 'Đế cam nằm trên hàng 6 và rẽ xuống E7; chừa 3 ô B7–D7 cho xanh da trời.',
    'Do not move orange down to fill the whole bottom edge. Both bottom corners are blocked and the middle needs two separate pieces.': 'Đừng kéo cam xuống lấp hết cạnh đáy vì hai góc đáy bị khóa và phần giữa cần hai mảnh riêng.',
    'What goes in the gap below lime?': 'Khoảng trống dưới xanh lá đặt mảnh gì?',
    'Cut yellow below its first row. Tap A4 to fill just A4 and A5. The two squares above them belong to lime.': 'Cắt vàng dưới hàng 1 rồi chạm A4 để lấp A4 và A5 (hai ô phía trên thuộc về xanh lá).',
    'No scissors are needed on this board. Lilac fills A4 through A6. Its upper end starts immediately below three missing cells.': 'Bàn này không cần kéo: tím nhạt lấp A4–A6, bắt đầu ngay dưới 3 ô bị khuyết.',
    'Look at the top row before placing purple. Leave D1 and E1 free above D2 and E2. Purple fills all four together.': 'Nhìn hàng trên cùng trước khi đặt tím: chừa D1–E1 ngay trên D2–E2 để tím lấp cả 4 ô.',
    'How do I close the long gap on the right?': 'Lấp khe dài bên phải thế nào?',
    'Save blue for F5. Its long stem runs up column F to F2, and its foot rests at G5.': 'Dành xanh dương cho F5: thân dài chạy dọc cột F lên F2 và chân nằm tại G5.',
    'Lilac lies along the bottom from C6 through E6. The single open corner at A6 matters more than the long straight edge.': 'Tím nhạt nằm ngang hàng đáy từ C6–E6. Ô góc lẻ ở A6 quan trọng hơn cạnh thẳng dài.',
    'The two final cuts use the same column line. Keep opposite sides. The lime piece needs three cells around A3, while coral needs only one.': 'Hai nhát cắt cuối cùng nằm trên cột 1 nhưng giữ hai phía ngược nhau: xanh lá cần 3 ô quanh A3, còn đỏ san hô chỉ lấy 1 ô.',
    'Should I use the full coral block?': 'Có dùng nguyên khối đỏ san hô không?',
    'No. Cut after its first column and put the lone left square at A6. The right part would overlap sky blue.': 'Không. Cắt sau cột 1 và đặt ô đơn bên trái tại A6; phần phải sẽ đè lên xanh da trời.',
    'Start at the right wall with green. Sky blue caps the upper left. Keep the bottom pair D7 and E7 for the last cut.': 'Bắt đầu ở tường phải với xanh lục, xanh da trời chụp góc trên trái và chừa cặp đáy D7–E7 cho nhát cắt cuối.',
    'Check the far left column. Sky blue covers A1 and A2, A3 is blocked, and teal fills A4 and A5.': 'Kiểm tra cột ngoài cùng bên trái: xanh da trời lấp A1–A2, A3 bị khóa và xanh ngọc lấp A4–A5.',
    'Why is there a gap below lilac?': 'Tại sao lại có khe dưới tím nhạt?',
    'That gap is intentional. Cut yellow below row 3 and use the bottom pair at D7. The piece sits directly beneath the lilac ledge.': 'Khe đó là chủ ý của lời giải: cắt vàng dưới hàng 3 và đặt cặp đáy vào D7 ngay dưới gờ tím nhạt.',
    'Look for the vertical pink strip at the top left. It takes A1 through A3. The final two empty squares should be on the bottom edge.': 'Tìm dải hồng dọc góc trên trái (A1–A3); hai ô trống cuối cùng sẽ nằm ở mép đáy.',
    'Use the high raspberry piece as a marker. It touches D1 and E1 and reaches down to D3. Lime starts on its right.': 'Lấy khối đỏ mâm xôi trên cao làm mốc (chạm D1, E1 và xuống tới D3); xanh lá bắt đầu ngay bên phải nó.',
    'Which green half belongs in the bottom row?': 'Nửa xanh lục nào đặt ở hàng đáy?',
    'Keep the lower part after cutting below row 1. Tap B7 to close B7 and C7 between lilac and sky blue.': 'Giữ nửa dưới sau khi cắt dưới hàng 1 rồi chạm B7 để lấp B7–C7 giữa tím nhạt và xanh da trời.',

    // Top solutions 2026 blog paragraphs
    'The quickest check for the Level 26 solution is the right wall. Put a finger over E5 before you move the first blue block. That block needs only the four squares above your finger. If it touches the bottom, there will be no room for teal to turn the corner. The two shades of blue are easy to confuse in a small screenshot. Watch the long straight edge on the darker one. It hangs from the top like a hook.': 'Mẹo kiểm tra nhanh Màn 26 là nhìn tường phải: khối xanh dương chỉ cần 4 ô phía trên E5 để chừa góc cua cho xanh ngọc; hãy để ý cạnh thẳng dài ở phần trên của khối xanh đậm.',
    'The big yellow shape has a tempting straight edge. It looks like the base of the tray, but orange needs five consecutive squares along that base. Set orange down before trying either cut piece. The yellow gap should now look like a stair with its highest step at F4. The blue piece goes in a separate pocket at the very top. A missed blue cut will leave a shallow strip where a rectangle should be.': 'Đặt khối cam dọc 5 ô hàng đáy trước khi cắt vàng để lộ bậc thang cao nhất tại F4; phần xanh dương cắt xong điền vào túi chữ nhật 2 hàng trên cùng bên phải.',
    'For the Level 28 solution, start at the bottom right and work back toward the upper left. The first purple piece reaches all the way to D6. That detail makes the last orange tap look impossible until you notice that the square directly below it is still free. Check the entire left edge next. Dark blue and teal should share it without leaving a gap. If a pink square reaches that wall, go back one placement and check which side you kept.': 'Màn 28 xếp ngược từ góc dưới phải lên trên trái: tím vươn tới D6 nhưng vẫn chừa ô dưới nó cho cam; xanh dương và xanh ngọc chia kín mép tường trái.',
    'You can tell whether the two bottom corners will close before using the last two pieces. Follow purple down column D. Its lowest square divides the empty row into a run of three on the left and two on the right. Orange wraps up the left wall by one square. Yellow wraps up the right wall by two. Move purple first if the runs are the wrong length. Cutting a smaller orange piece will only hide the problem.': 'Quan sát ô đáy của tím ở cột D: nó chia hàng cuối thành 3 ô bên trái (cho cam) và 2 ô bên phải (cho vàng). Nếu tỷ lệ lệch, hãy chỉnh lại vị trí tím trước khi cắt.',
    'Compare the two vertical cuts side by side. The useful yellow piece ends up against the upper right corner. The useful coral piece is a neat rectangle that closes the lower left. Count the rows in the open space under lime. There should be exactly two, each three squares wide. If the rectangle is one square short, check whether the coral cut passed through the third column or just beyond it.': 'Hai nhát cắt dọc Màn 30: phần vàng giữ lại khớp góc trên phải, phần đỏ san hô giữ lại là hình chữ nhật 3×2 lấp kín góc dưới trái dưới xanh lá.',
    'Find the two missing corners across the top of the mold. The short purple elbow belongs in the opposite corner at the bottom left. Putting it there gives the pink strip a clear stopping point. For the very last piece, look for a small bend that touches the right wall. The single square split off the raspberry block cannot make that turn.': 'Đặt góc tím ngắn vào góc dưới trái để chặn điểm dừng cho dải hồng; mảnh đỏ mâm xôi cuối cần phần ngoặt 3 ô ở bên phải chứ không phải ô đơn lẻ.',
    'Start by looking at the bottom edge, even though the last move will be on the left. The lower corners are missing, so a long horizontal piece can look centered while sitting a row too low. The three sky blue squares should sit under orange. Near the finish, look under lime for a narrow vertical opening exactly two squares tall.': 'Chú ý hai góc đáy bị khuyết ở Thùng rác 7 để không đặt cam tụt hàng; 3 ô xanh da trời nằm dưới cam và khe dọc cao 2 ô dưới xanh lá dành cho phần vàng.',
    'This is the one to try if cutting is slowing you down. Set the narrow lilac piece against the left wall and notice where it stops. Three missing squares sit above it. Across the board, a long vertical opening should remain below teal. Keep the blue piece available to fill that opening. Its small foot points toward the outer wall.': 'Thùng rác 8 không cần cắt: đặt tím nhạt dọc tường trái ngay dưới 3 ô khuyết và dành khối xanh dương cho khe dọc bên phải với chân hướng ra tường ngoài.',
    'In the Bin 9 solution, two cuts follow the same line and give you completely different jobs. One produces a tiny coral square for the bottom left. The other produces a three-square lime corner for the upper left. Pause before discarding anything. The little coral piece looks like waste on most main trays. Here it is the only part of that block you need.': 'Ở Thùng rác 9, hai nhát cắt đều ở cột 1 nhưng ngược vai trò: đỏ san hô lấy đúng 1 ô nhỏ cho góc dưới trái A6, còn xanh lá lấy 3 ô cho góc trên trái.',
    'Use the dark spaces at the bottom as a frame. The final yellow pair rests under the lilac ledge. If you see a longer horizontal gap, look at the blue piece to the left of it. The blue stem should extend down column C into the last row. Once that stem is in place, the remaining gap is exactly two squares wide.': 'Ở Thùng rác 10, kiểm tra chân xanh dương chạy dọc cột C xuống hàng đáy để chừa đúng khe 2 ô ngang dưới gờ tím nhạt cho cặp vàng cuối.',
    'Use the first placement as a second check. For example, the current Bin 8 solution starts with lilac at A5. The earlier Bin 8 solution starts with lilac at D6 on a smaller mold. Both use the same color, so a screenshot of the first block alone can send you down the wrong path.': 'Hãy kiểm tra thêm nước đầu tiên: ví dụ bản mới Thùng rác 8 đặt tím nhạt ở A5 (7×7), còn bản cũ đặt tím nhạt ở D6 (6×6).'
  };

  function translatePattern(s) {
    var m;
    if ((m = /^(\d+)\s+players?$/i.exec(s))) return m[1] + ' người chơi';
    if ((m = /^(\d+)\s+of\s+(\d+)\s+matches$/i.exec(s))) return m[1] + ' / ' + m[2] + ' kết quả';
    if ((m = /^Main levels cleared in (\S+) up to the snapshot below\.$/i.exec(s))) {
      return 'Các màn chính đã vượt qua trong tuần ' + m[1] + ' tính tới thời điểm cập nhật dưới đây.';
    }
    if ((m = /^Estimated rank\s*(.+)$/i.exec(s))) return 'Hạng ước tính ' + m[1];
    if ((m = /^Score:\s*(\d+)$/i.exec(s))) return 'Điểm: ' + m[1];
    if ((m = /^(\d+)\s+levels?$/i.exec(s))) return m[1] + ' màn';
    if ((m = /^(\d+)\s+rescues?$/i.exec(s))) return m[1] + ' cứu hộ';
    if ((m = /^(\d+)\s+squares?$/i.exec(s))) return m[1] + ' ô';

    // Titles & headings
    if ((m = /^Block Puzzle Torture Level (\d+) Solution\s*[–-]\s*(.+)$/i.exec(s))) {
      return 'Lời giải Block Puzzle Torture Màn ' + m[1] + ' – ' + (EXACT[m[2]] || m[2]);
    }
    if ((m = /^Block Puzzle Torture Level (\d+) Solution\s*\((\d+)\)\s*-\s*Block Puzzle$/i.exec(s))) {
      return 'Lời giải Block Puzzle Torture Màn ' + m[1] + ' (' + m[2] + ') - Block Puzzle';
    }
    if ((m = /^Block Puzzle Torture Level (\d+) Solution$/i.exec(s))) {
      return 'Lời giải Block Puzzle Torture Màn ' + m[1];
    }
    if ((m = /^Block Puzzle Torture Bin Level (\d+) Solution\s*[–-]\s*(.+)$/i.exec(s))) {
      return 'Lời giải Thùng rác Block Puzzle Torture Màn ' + m[1];
    }
    if ((m = /^Block Puzzle Torture Bin Level (\d+) Solution(?:\s*\(?(\d+)\)?)?(?:\s*[|-]\s*Block Puzzle)?$/i.exec(s))) {
      return 'Lời giải Thùng rác Block Puzzle Torture Màn ' + m[1] + (m[2] ? ' (' + m[2] + ')' : '') + (/Block Puzzle$/i.test(s) ? ' | Block Puzzle' : '');
    }
    if ((m = /^Bin Level (\d+)\s+(step by step|board check|FAQ|Solution)(?:\s+(?:[·•]\s*)?(.+))?$/i.exec(s))) {
      var part = m[2].toLowerCase() === 'step by step' ? 'hướng dẫn từng bước' : m[2].toLowerCase() === 'board check' ? 'kiểm tra bàn cờ' : m[2].toLowerCase() === 'faq' ? 'hỏi đáp' : 'lời giải';
      return 'Thùng rác Màn ' + m[1] + ' – ' + part + (m[3] ? ' · ' + (translatePattern(m[3]) || m[3]) : '');
    }
    if ((m = /^Bin (\d+)\s+(starting board|complete\s*[·•]\s*(\d+)\s*blocks?\s*saved)$/i.exec(s))) {
      if (m[2].toLowerCase() === 'starting board') return 'Bàn cờ ban đầu Thùng rác ' + m[1];
      return 'Hoàn thành Thùng rác ' + m[1] + ' · Đã cứu ' + m[3] + ' khối';
    }
    if ((m = /^Level (\d+)\s+(starting board|step by step|board check|FAQ)(?:\s+(?:[·•]\s*)?(.+))?$/i.exec(s))) {
      var kind = m[2].toLowerCase();
      var lbl = kind === 'starting board' ? 'Bàn cờ ban đầu Màn ' + m[1] : kind === 'step by step' ? 'Hướng dẫn từng bước Màn ' + m[1] : kind === 'board check' ? 'Kiểm tra bàn cờ Màn ' + m[1] : 'Hỏi đáp Màn ' + m[1];
      return lbl + (m[3] ? ' · ' + (translatePattern(m[3]) || m[3]) : '');
    }
    if ((m = /^Step by step\s+(.+)$/i.exec(s))) {
      return 'Hướng dẫn từng bước · ' + (translatePattern(m[1]) || m[1]);
    }
    if ((m = /^Level (\d+) solution(?:\s*→)?$/i.exec(s))) {
      return 'Lời giải Màn ' + m[1] + (s.indexOf('→') !== -1 ? ' →' : '');
    }
    if ((m = /^Level (\d+) walkthrough(?:\s*→)?$/i.exec(s))) {
      return 'Hướng dẫn Màn ' + m[1] + (s.indexOf('→') !== -1 ? ' →' : '');
    }
    if ((m = /^(Current|Earlier) layout\s*·\s*(\d+×\d+)$/i.exec(s))) {
      return (m[1].toLowerCase() === 'current' ? 'Bố cục hiện tại · ' : 'Bố cục cũ · ') + m[2];
    }
    if ((m = /^Starting board\s*·\s*(\d+×\d+)$/i.exec(s))) return 'Bàn cờ ban đầu · ' + m[1];
    if ((m = /^Which (Bin \d+) layout matches my save\?$/i.exec(s))) return 'Bố cục ' + m[1].replace('Bin', 'Thùng rác') + ' nào khớp với bản lưu của tôi?';
    if ((m = /^Where do I start counting on (Bin )?Level (\d+)\?$/i.exec(s))) {
      return 'Bắt đầu đếm ô từ đâu ở ' + (m[1] ? 'Thùng rác ' : '') + 'Màn ' + m[2] + '?';
    }
    if ((m = /^Which Level (\d+) pieces go in the bin\?$/i.exec(s))) {
      return 'Những mảnh nào ở Màn ' + m[1] + ' cần bỏ vào thùng rác?';
    }

    // Cut guide dynamic UI & labels
    if ((m = /^Level (\d+)\s*·\s*(?:Cut (\d+)\s*·\s*)?(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)$/i.exec(s))) {
      return 'Màn ' + m[1] + (m[2] ? ' · Cắt ' + m[2] : '') + ' · ' + cVi(m[3]);
    }
    if ((m = /^Cut (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) (below row|after column) (\d+)$/i.exec(s))) {
      return 'Cắt khối ' + cVi(m[1]) + (m[2] === 'below row' ? ' dưới hàng ' : ' sau cột ') + m[3];
    }
    if ((m = /^Setting up the (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) block…$/i.exec(s))) {
      return 'Đang chuẩn bị khối ' + cVi(m[1]) + '…';
    }
    if ((m = /^Keep the (top|bottom|left|right) piece \((\d+) squares\)\. Tap ([A-G][1-7]) on the tray\.$/i.exec(s))) {
      return 'Giữ phần bên ' + sVi(m[1]) + ' (' + m[2] + ' ô). Chạm ô ' + m[3] + ' trên khay.';
    }
    if ((m = /^Practice (Level \d+ cuts|sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)(?:\s*→)?$/i.exec(s))) {
      if (/^Level/i.test(m[1])) return 'Luyện cắt Màn ' + m[1].replace(/\D+/g, '') + (s.indexOf('→') !== -1 ? ' →' : '');
      return 'Luyện cắt ' + cVi(m[1]);
    }
    if ((m = /^See (?:both L shapes on |why pink stops at G5 on |how yellow reaches F4 on )Level (\d+)\s*→$/i.exec(s))) {
      return 'Xem giải thích chi tiết Màn ' + m[1] + ' →';
    }
    if ((m = /^Compare both gaps on Level (\d+)\s*→$/i.exec(s))) return 'So sánh cả hai khoảng trống ở Màn ' + m[1] + ' →';
    if ((m = /^See all seven moves\s*→$/i.exec(s))) return 'Xem đủ 7 nước đi →';

    // Navigation & dates & counts
    if ((m = /^Bin Level (\d+)$/i.exec(s))) return 'Thùng rác · Màn ' + m[1];
    if ((m = /^Bin (\d+)$/i.exec(s))) return 'Thùng rác ' + m[1];
    if ((m = /^Level (\d+)$/i.exec(s))) return 'Màn ' + m[1];
    if ((m = /^Levels (\d+[–-]\d+)$/i.exec(s))) return 'Màn ' + m[1];
    if ((m = /^Step (\d+)$/i.exec(s))) return 'Bước ' + m[1];
    if ((m = /^←\s*Level (\d+)$/i.exec(s))) return '← Màn ' + m[1];
    if ((m = /^Level (\d+)\s*→$/i.exec(s))) return 'Màn ' + m[1] + ' →';
    if ((m = /^←\s*Bin (\d+)$/i.exec(s))) return '← Thùng rác ' + m[1];
    if ((m = /^Bin (\d+)\s*→$/i.exec(s))) return 'Thùng rác ' + m[1] + ' →';
    if ((m = /^(\d+)\s*×\s*(\d+)\s*·\s*(\d+|No)\s+cuts?$/i.exec(s))) {
      return m[1] + '×' + m[2] + ' · ' + (/no/i.test(m[3]) ? 'Không cần cắt' : m[3] + ' lượt cắt');
    }
    if ((m = /^(\d+)\s*×\s*(\d+)\s*·\s*(\d+)\s+blocks?\s*·\s*(\d+|No)\s+cuts?$/i.exec(s))) {
      return m[1] + '×' + m[2] + ' · ' + m[3] + ' khối · ' + (/no/i.test(m[4]) ? 'Không cần cắt' : m[4] + ' lượt cắt');
    }
    if ((m = /^(\d+)\s+cuts?$/i.exec(s))) return m[1] + ' lượt cắt';
    if ((m = /^(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},\s+\d{4}$/i.test(s) && s)) {
      return dateVi(s);
    }
    if ((m = /^Effective\s+(.+)$/i.exec(s))) return 'Có hiệu lực từ ' + dateVi(m[1]);
    if ((m = /^Last updated\s+(.+)$/i.exec(s))) return 'Cập nhật lần cuối ' + dateVi(m[1]);
    if ((m = /^·\s*Updated\s+(.+)$/i.exec(s))) return ' · Cập nhật ' + dateVi(m[1]);
    if ((m = /^Back to (.+)$/i.exec(s))) return 'Quay lại ' + m[1];
    if ((m = /^Play Level (\d+)$/i.exec(s))) return 'Chơi Màn ' + m[1];
    if ((m = /^Next:\s*Level (\d+)$/i.exec(s))) return 'Tiếp theo: Màn ' + m[1];
    if ((m = /^Previous:\s*Level (\d+)$/i.exec(s))) return 'Trước: Màn ' + m[1];

    // Formulaic <li> step fragments (with <b>CELL</b> handled seamlessly!)
    if ((m = /^Select the (three-square )?(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) (block|piece), then tap$/i.exec(s))) {
      return 'Chọn ' + (m[1] ? 'khối 3 ô ' : (m[3] === 'piece' ? 'mảnh ' : 'khối ')) + cVi(m[2]) + ', rồi chạm';
    }
    if ((m = /^Select the (top|bottom|left|right) (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) piece, then tap$/i.exec(s))) {
      return 'Chọn mảnh ' + cVi(m[2]) + ' bên ' + sVi(m[1]) + ', rồi chạm';
    }
    if ((m = /^(top|bottom|left|right) (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)$/i.exec(s))) {
      return cVi(m[2]) + ' (' + sVi(m[1]) + ')';
    }
    if ((m = /^(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)$/i.exec(s))) {
      return cVi(m[1]);
    }
    if ((m = /^(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)\s+→$/i.exec(s))) {
      return cVi(m[1]) + ' →';
    }
    if ((m = /^(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) piece\s+→$/i.exec(s))) {
      return 'mảnh ' + cVi(m[1]) + ' →';
    }
    if ((m = /^(top|bottom|left|right) (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) piece\s+→$/i.exec(s))) {
      return 'mảnh ' + cVi(m[2]) + ' bên ' + sVi(m[1]) + ' →';
    }
    if ((m = /^Select the scissors and the (?:five-square )?(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) block\. Swipe (horizontally|vertically) (below row|after column) (\d+)\. Keep the (top|bottom|left|right) (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) piece\.$/i.exec(s))) {
      return 'Chọn kéo rồi chạm khối ' + cVi(m[1]) + '. Vuốt ' + (m[2] === 'horizontally' ? 'ngang' : 'dọc') + (m[3] === 'below row' ? ' dưới hàng ' : ' sau cột ') + m[4] + '. Giữ mảnh ' + cVi(m[6]) + ' bên ' + sVi(m[5]) + '.';
    }
    if ((m = /^(?:Use the scissors on the|Choose scissors, then) (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) block\. (?:Cut|Swipe) (horizontally|vertically) (below row|after column) (\d+)(?: from the top)?\. Keep the (top|bottom|left|right) (?:\1 )?piece\.$/i.exec(s))) {
      return 'Chọn kéo rồi chạm khối ' + cVi(m[1]) + '. Cắt ' + (m[2] === 'horizontally' ? 'ngang' : 'dọc') + (m[3] === 'below row' ? ' dưới hàng ' : ' sau cột ') + m[4] + '. Giữ mảnh ' + cVi(m[1]) + ' bên ' + sVi(m[5]) + '.';
    }
    if ((m = /^Use the scissors on the (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) block\. Cut (horizontally|vertically) (below row|after column) (\d+)(?: from the top| from the left)?\.$/i.exec(s))) {
      return 'Dùng kéo cắt ' + (m[2] === 'horizontally' ? 'ngang' : 'dọc') + ' khối ' + cVi(m[1]) + (m[3] === 'below row' ? ' dưới hàng ' : ' sau cột ') + m[4] + '.';
    }
    if ((m = /^At (\d+\/\d+), (?:drag|drop) (?:these|the spares) (?:to|into) the bin (?:one at a time|one by one)\. (.+)\.$/i.exec(s))) {
      return 'Khi đạt ' + m[1] + ', kéo từng mảnh thừa vào thùng rác: ' + sparesVi(m[2]) + '.';
    }
    if ((m = /^To finish Level (\d+), drag the spares into the bin one at a time\. (.+)\.$/i.exec(s))) {
      return 'Để qua Màn ' + m[1] + ', kéo từng mảnh thừa vào thùng rác: ' + sparesVi(m[2]) + '.';
    }
    if ((m = /^After filling all (\d+) squares, discard (.+)\. Wait for each drop\.$/i.exec(s))) {
      var list = m[2].split(/\s*,\s*/).map(sparesVi).join(', ');
      return 'Sau khi lấp đủ ' + m[1] + ' ô, bỏ vào thùng rác lần lượt: ' + list + '. Chờ từng mảnh rơi xuống hẳn.';
    }

    // Standard walkthrough & bin footer / lead / boilerplate
    if ((m = /^Use (\d+) different blocks\. Tap in order$/i.exec(s))) {
      return 'Dùng ' + m[1] + ' khối khác nhau. Chạm theo thứ tự';
    }
    if ((m = /^Block Puzzle shows the Level (\d+) solution in (\d+) placements\. (.+?)\. Tap$/i.exec(s))) {
      return 'Hướng dẫn Màn ' + m[1] + ' với ' + m[2] + ' lượt đặt khối. Chạm theo thứ tự';
    }
    if ((m = /^Block Puzzle shows how to fill the Bin Level (\d+) mold with (\d+) blocks\. Tap$/i.exec(s))) {
      return 'Cách lấp đầy khuôn Thùng rác Màn ' + m[1] + ' với ' + m[2] + ' khối. Chạm';
    }
    if ((m = /^Count the columns from the left and the rows from the top\. Use the enlarged block for cuts and the wooden tray for tap targets\.$/i.test(s))) {
      return 'Đếm cột từ trái sang phải và hàng từ trên xuống dưới. Cắt trên khối phóng to và đặt khối theo ô trên khay gỗ.';
    }
    if ((m = /^Count from the top left\. Read the cut on the enlarged block and the tap target on the tray\.$/i.test(s))) {
      return 'Đếm từ góc trên trái. Canh đường cắt trên khối phóng to và xem vị trí chạm trên khay gỗ.';
    }
    if ((m = /^Count right from A and down from 1\. A1 stays in the upper left even if it is blocked\.$/i.test(s))) {
      return 'Đếm sang phải từ A và xuống dưới từ 1. Ô A1 luôn là góc trên trái kể cả khi ô đó bị khóa.';
    }
    if ((m = /^Count right from A and down from 1\. Count the cut line on the loose block\. Find the tap target on the tray\.$/i.test(s))) {
      return 'Đếm sang phải từ A và xuống dưới từ 1. Canh nét cắt trên khối rời rồi tìm tọa độ chạm trên khay.';
    }
    if ((m = /^Count columns from the left and rows from the top\. A1 is the upper left, even on a mold with missing corners\. The dark squares are off limits\.$/i.test(s))) {
      return 'Đếm cột từ trái sang và hàng từ trên xuống. A1 luôn là góc trên trái kể cả khi khuôn bị khuyết góc; các ô tối màu không đặt được.';
    }
    if ((m = /^We used browser automation to play Level (\d+) on Block Puzzle\. We confirmed all (\d+) squares were filled, discarded (\d+) spare pieces and checked the victory screen\. The screenshots follow those moves\.$/i.exec(s))) {
      return 'Chúng tôi đã chạy kiểm chứng trực tiếp Màn ' + m[1] + ' trên Block Puzzle: lấp đủ ' + m[2] + ' ô, dọn sạch ' + m[3] + ' mảnh thừa và xác nhận qua màn thành công.';
    }

    return null;
  }

  function translateHtmlPattern(innerHtml) {
    var s = innerHtml.replace(/\s+/g, ' ').trim();
    if (BLOCK_VI[s]) return BLOCK_VI[s];

    var m;
    // Lead line: Tap in order <strong>...</strong>.
    if ((m = /^(.*?)Tap in order <strong>([^<]+)<\/strong>\.$/i.exec(s))) {
      var prefix = m[1].trim();
      var prefixVi = '';
      if (prefix) {
        prefixVi = translateCutLead(prefix) || translateBinLead(prefix) || (EXACT[prefix] || prefix);
        if (prefixVi && !/[.!?]$/.test(prefixVi)) prefixVi += '.';
        prefixVi += ' ';
      }
      return prefixVi + 'Chạm theo thứ tự <strong>' + m[2] + '</strong>.';
    }
    if ((m = /^Block Puzzle shows the Level (\d+) solution in (\d+) placements\.\s*(.+?)\s*Tap <strong>([^<]+)<\/strong>\.$/i.exec(s))) {
      return 'Lời giải Màn ' + m[1] + ' với ' + m[2] + ' lần đặt khối. ' + translateCutLead(m[3]) + ' Chạm <strong>' + m[4] + '</strong>.';
    }
    if ((m = /^Block Puzzle shows how to fill the Bin Level (\d+) mold with (\d+) blocks\. Tap <strong>([^<]+)<\/strong>\.$/i.exec(s))) {
      return 'Cách lấp đầy khuôn Thùng rác Màn ' + m[1] + ' với ' + m[2] + ' khối. Chạm <strong>' + m[3] + '</strong>.';
    }
    // Cut page 43 items
    if ((m = /^Cut the <strong>(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) block<\/strong> (below row|after column) (\d+)\. Keep the (top|bottom|left|right) piece \((\d+) squares\) and tap <b>([A-G][1-7])<\/b>\.$/i.exec(s))) {
      return 'Cắt <strong>khối ' + cVi(m[1]) + '</strong> ' + (m[2] === 'below row' ? 'dưới hàng ' : 'sau cột ') + m[3] + '. Giữ mảnh bên ' + sVi(m[4]) + ' (' + m[5] + ' ô) rồi chạm <b>' + m[6] + '</b>.';
    }
    // Blog Strategy progress counter: <strong>11/16</strong> filled · 5 open squares
    if ((m = /^<strong>(\d+\/\d+)<\/strong> filled · (\d+) open squares?$/i.exec(s))) {
      return 'Đã lấp <strong>' + m[1] + '</strong> · còn ' + m[2] + ' ô trống';
    }
    // Top solutions 2026 card headings & routes
    if ((m = /^<a href="([^"]+)">((?:Bin )?Level \d+) solution<\/a>\s*·\s*(.+)$/i.exec(s))) {
      var lv = m[2].replace(/^Bin Level (\d+)/i, 'Thùng rác Màn $1').replace(/^Level (\d+)/i, 'Màn $1');
      return '<a href="' + m[1] + '">Lời giải ' + lv + '</a> · ' + (EXACT[m[3]] || m[3]);
    }
    if ((m = /^<a href="([^"]+)">((?:Bin )?Level \d+) walkthrough →<\/a>\s*(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) at ([A-G][1-7]) to (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) at ([A-G][1-7])\. (.+)$/i.exec(s))) {
      var lvW = m[2].replace(/^Bin Level (\d+)/i, 'Thùng rác Màn $1').replace(/^Level (\d+)/i, 'Màn $1');
      return '<a href="' + m[1] + '">Hướng dẫn ' + lvW + ' →</a> ' + cVi(m[3]) + ' tại ' + m[4] + ' đến ' + cVi(m[5]) + ' tại ' + m[6] + '. ' + translateCutSentenceList(m[7]);
    }
    // Walkthrough index cards & chips
    if ((m = /^<a href="([^"]+)">Level (\d+) (solution|walkthrough)(?: <span[^>]*>→<\/span>| →)?<\/a><small>(.+?)<\/small>$/i.exec(s))) {
      var tag = m[3].toLowerCase() === 'solution' ? 'Lời giải Màn ' : 'Hướng dẫn Màn ';
      return '<a href="' + m[1] + '">' + tag + m[2] + ' →</a><small>' + (translatePattern(m[4]) || m[4]) + '</small>';
    }
    if ((m = /^(?:(top|bottom|left|right)\s+)?(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) <b>([A-G][1-7])<\/b>$/i.exec(s))) {
      return cVi(m[2]) + (m[1] ? ' (' + sVi(m[1]) + ')' : '') + ' <b>' + m[3] + '</b>';
    }
    // Headings with <span>Block Puzzle Torture</span> and <small>/<time>
    if ((m = /^<span>Block Puzzle Torture<\/span> Level (\d+) Solution <time([^>]*)>\((\d+)\)<\/time>$/i.exec(s))) {
      return '<span>Block Puzzle Torture</span> Lời giải Màn ' + m[1] + ' <time' + m[2] + '>(' + m[3] + ')</time>';
    }
    if ((m = /^<span class="ob-kicker">Block Puzzle Torture<\/span> <span class="rank-name">Leaderboard<\/span> <small>\((\d+)\)<\/small>$/i.exec(s))) {
      return '<span class="ob-kicker">Block Puzzle Torture</span> <span class="rank-name">Bảng xếp hạng</span> <small>(' + m[1] + ')</small>';
    }
    if ((m = /^(Level \d+|Bin Level \d+) step by step <small>(.+?)<\/small>$/i.exec(s)) || (m = /^Step by step <small>(.+?)<\/small>$/i.exec(s))) {
      if (m.length === 2) return 'Hướng dẫn từng bước <small>' + (translatePattern(m[1]) || m[1]) + '</small>';
      var head = /^Bin/i.test(m[1]) ? m[1].replace(/^Bin Level (\d+)/i, 'Thùng rác Màn $1 – từng bước') : m[1].replace(/^Level (\d+)/i, 'Màn $1 – từng bước');
      return head + ' <small>' + (translatePattern(m[2]) || m[2]) + '</small>';
    }
    // Credit line
    if ((m = /^By <a href="([^"]+)">Block Puzzle<\/a>(?:\s*·\s*<a href="([^"]+)">([^<]+)<\/a>)?(?:\s*·\s*(Updated )?<time([^>]*)>([^<]+)<\/time>)?$/i.exec(s))) {
      var out = 'Bởi <a href="' + m[1] + '">Block Puzzle</a>';
      if (m[2]) out += ' · <a href="' + m[2] + '">' + (EXACT[m[3]] || m[3]) + '</a>';
      if (m[6]) out += ' · ' + (m[4] ? 'Cập nhật ' : '') + '<time' + m[5] + '>' + dateVi(m[6]) + '</time>';
      return out;
    }
    if ((m = /^By <a href="([^"]+)">Block Puzzle<\/a>\s*·\s*(Updated )?([A-Za-z]+\s+\d+,\s+\d{4})$/i.exec(s))) {
      return 'Bởi <a href="' + m[1] + '">Block Puzzle</a> · ' + (m[2] ? 'Cập nhật ' : '') + dateVi(m[3]);
    }
    // Last updated <time>
    if ((m = /^Last updated <time([^>]*)>([^<]+)<\/time>$/i.exec(s))) {
      return 'Cập nhật lần cuối <time' + m[1] + '>' + dateVi(m[2]) + '</time>';
    }
    // Step <li>
    if ((m = /^Select the (three-square )?(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) (block|piece), then tap <b>([A-G][1-7])<\/b>\.$/i.exec(s))) {
      return 'Chọn ' + (m[1] ? 'khối 3 ô ' : (m[3] === 'piece' ? 'mảnh ' : 'khối ')) + cVi(m[2]) + ', rồi chạm <b>' + m[4] + '</b>.';
    }
    if ((m = /^Select the (top|bottom|left|right) (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) piece, then tap <b>([A-G][1-7])<\/b>\.$/i.exec(s))) {
      return 'Chọn mảnh ' + cVi(m[2]) + ' bên ' + sVi(m[1]) + ', rồi chạm <b>' + m[3] + '</b>.';
    }
    if ((m = /^(top|bottom|left|right) (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) piece → <b>([A-G][1-7])<\/b>\.$/i.exec(s))) {
      return 'Mảnh ' + cVi(m[2]) + ' bên ' + sVi(m[1]) + ' → <b>' + m[3] + '</b>.';
    }
    if ((m = /^(sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)(?: piece)? → <b>([A-G][1-7])<\/b>\.$/i.exec(s))) {
      return cVi(m[1]) + ' → <b>' + m[2] + '</b>.';
    }
    if ((m = /^Leave ([A-G][1-7](?:,\s*[A-G][1-7])*(?:\s+and\s+[A-G][1-7])?) open for (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry)\.$/i.exec(s))) {
      return 'Chừa trống các ô ' + m[1].replace(/\s+and\s+/i, ' và ') + ' cho khối ' + cVi(m[2]) + '.';
    }
    return null;
  }

  function translateCutSentenceList(str) {
    if (/Use all ten placements without cutting\./i.test(str)) return 'Đặt đủ 10 khối mà không cần cắt.';
    return str.replace(/Cut (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) (below row|after column) (\d+)/gi, function (_, col, dir, num) {
      return 'Cắt ' + cVi(col) + (/below/i.test(dir) ? ' dưới hàng ' : ' sau cột ') + num;
    }).replace(/\band\b/gi, 'và');
  }

  function translateCutLead(prefix) {
    if (/^Use the (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) rectangle, (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) L and (sky blue|purple|teal|lime|pink|orange|blue|green|yellow|coral|lilac|raspberry) L\. No cuts needed\.?$/i.test(prefix)) {
      var m = /^Use the ([\w ]+) rectangle, ([\w ]+) L and ([\w ]+) L\. No cuts needed\.?$/i.exec(prefix);
      return 'Dùng hình chữ nhật ' + cVi(m[1]) + ', chữ L ' + cVi(m[2]) + ' và chữ L ' + cVi(m[3]) + '. Không cần cắt';
    }
    if (/^Cut /i.test(prefix)) return translateCutSentenceList(prefix.replace(/\.$/, ''));
    return null;
  }

  function translateBinLead(prefix) {
    var m = /^Use (\d+) different blocks\.?$/i.exec(prefix);
    if (m) return 'Dùng ' + m[1] + ' khối khác nhau';
    return null;
  }

  // Fallback smart translator for walkthrough/bin/cut narrative English sentences so EVERY level 1..30 & bin 1..10 is readable & natural Vietnamese
  function smartNarrativeVi(txt) {
    var s = txt;
    // Check if mostly English words
    if (!/[a-z]{3,}/i.test(s) || /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(s)) {
      return null;
    }
    // Common exact sentences on Bin/Walkthrough index or level pages
    var m;
    if ((m = /^Count (\d+) open squares on the (\d+×\d+) mold\. Start with (.+?) at ([A-G][1-7])\. If Bin (\d+) starts with (.+?) at ([A-G][1-7]), switch layouts\.$/i.exec(s))) {
      return 'Đếm ' + m[1] + ' ô trống trên khuôn ' + m[2] + '. Bắt đầu bằng khối ' + cVi(m[3]) + ' tại ' + m[4] + '. Nếu Thùng rác ' + m[5] + ' bắt đầu bằng khối ' + cVi(m[6]) + ' tại ' + m[7] + ', hãy chuyển sang bố cục kia.';
    }
    return null;
  }

  var ATTR_VI = {
    '#rSearch': { placeholder: 'Tìm biệt danh', 'aria-label': 'Tìm trên bảng xếp hạng theo biệt danh' },
    '#rMine': { 'aria-label': 'Thứ hạng của bạn' },
    '.ob-periods': { 'aria-label': 'Chọn bảng xếp hạng' },
    'nav[aria-label="Breadcrumb"]': { 'aria-label': 'Đường dẫn' },
    '.ob-brand': { 'aria-label': 'Trang chủ Block Puzzle' },
    'nav[aria-label="Walkthrough navigation"]': { 'aria-label': 'Điều hướng giải màn' },
    '#practice-audio': { 'aria-label': 'Âm thanh luyện cắt' }
  };

  function norm(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  var origText = new WeakMap();
  var origHtml = new WeakMap();
  var origAttr = new WeakMap();
  var origTitle = document.title;
  var lang = 'vi';
  var applying = false;

  try {
    var saved = localStorage.getItem(KEY);
    if (saved === 'vi' || saved === 'en') lang = saved;
    else {
      var g = localStorage.getItem('bp.language');
      if (g === 'vi' || g === 'en') lang = g;
      else lang = /^vi\b/i.test(navigator.language || '') ? 'vi' : 'en';
    }
  } catch (_) {
    lang = 'vi';
  }

  function canRewriteBlock(el) {
    if (!el || !el.parentElement) return false;
    if (el.closest('#obLangToggle,#list-global,#list-weekly,#list-rescue,#practice,#rMine,script,style,noscript,code,pre,bdi,svg')) return false;
    if (el.querySelector('div,p,ul,ol,table,button,input,select,textarea,[data-drill],[id],a[href="#level-2"]')) return false;
    return true;
  }

  function translateBlocks(root, toVi) {
    if (!root || !root.querySelectorAll) return;
    var els = root.querySelectorAll('h1,h2,h3,h4,p,li,summary,figcaption,dt,dd,small');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!canRewriteBlock(el)) continue;
      if (!origHtml.has(el)) {
        origHtml.set(el, el.innerHTML);
      }
      var base = origHtml.get(el);
      if (!toVi) {
        if (el.innerHTML !== base) el.innerHTML = base;
        continue;
      }
      var mapped = translateHtmlPattern(base);
      if (!mapped) {
        if (el.querySelector('a,time,img,svg')) {
          mapped = BLOCK_VI[norm(base)];
        } else {
          var textOnly = norm(el.textContent);
          mapped = BLOCK_VI[textOnly] || EXACT[textOnly] || translatePattern(textOnly) || smartNarrativeVi(textOnly);
        }
      }
      if (mapped && el.querySelector('a') && mapped.indexOf('<a') === -1) {
        mapped = null;
      }
      if (mapped && el.innerHTML !== mapped) {
        el.innerHTML = mapped;
      }
    }
  }

  function translateTextNode(node, toVi) {
    var parent = node.parentElement;
    if (!parent || parent.closest('#obLangToggle,script,style,noscript,code,pre,bdi,svg')) return;
    if (parent.closest('#list-global,#list-weekly,#list-rescue')) return;
    var cur = node.nodeValue || '';
    var trimmed = norm(cur);
    if (!trimmed) return;

    if (!origText.has(node)) {
      origText.set(node, cur);
    } else if (toVi && node.nodeValue !== origText.get(node)) {
      var directCheck = EXACT[trimmed] || translatePattern(trimmed);
      if (directCheck) origText.set(node, cur);
    }

    var base = origText.get(node);
    if (!toVi) {
      if (node.nodeValue !== base) node.nodeValue = base;
      return;
    }

    var key = norm(base);
    var mapped = EXACT[key] || translatePattern(key) || smartNarrativeVi(key);
    if (!mapped) return;
    var lead = /^\s*/.exec(base)[0];
    var trail = /\s*$/.exec(base)[0];
    var next = lead + mapped + trail;
    if (node.nodeValue !== next) node.nodeValue = next;
  }

  function translateAttrs(toVi) {
    Object.keys(ATTR_VI).forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        var map = ATTR_VI[sel];
        if (!origAttr.has(el)) origAttr.set(el, {});
        var store = origAttr.get(el);
        Object.keys(map).forEach(function (attr) {
          if (!(attr in store)) store[attr] = el.getAttribute(attr);
          if (toVi) {
            el.setAttribute(attr, map[attr]);
          } else if (store[attr] !== null) {
            el.setAttribute(attr, store[attr]);
          }
        });
      });
    });
    var audioBtn = document.getElementById('practice-audio');
    if (audioBtn) {
      var pressed = audioBtn.getAttribute('aria-pressed') === 'true';
      if (toVi) {
        audioBtn.title = pressed ? 'Tắt âm thanh luyện cắt' : 'Bật âm thanh luyện cắt';
      } else {
        audioBtn.title = pressed ? 'Mute practice sound' : 'Turn on practice sound';
      }
    }
  }

  function translateTree(root, toVi) {
    if (!root) return;
    translateBlocks(root, toVi);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) {
      translateTextNode(n, toVi);
    }
    var opts = root.querySelectorAll ? root.querySelectorAll('option') : [];
    for (var i = 0; i < opts.length; i++) {
      var opt = opts[i];
      if (!origText.has(opt)) origText.set(opt, opt.textContent);
      var base = origText.get(opt);
      if (!toVi) {
        if (opt.textContent !== base) opt.textContent = base;
      } else {
        var m = translatePattern(norm(base));
        if (m && opt.textContent !== m) opt.textContent = m;
      }
    }
  }

  function updateButtons() {
    var toggle = document.getElementById('obLangToggle');
    if (!toggle) return;
    toggle.querySelectorAll('button[data-ob-lang]').forEach(function (btn) {
      var active = btn.getAttribute('data-ob-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function applyLang(nextLang, persist) {
    lang = nextLang === 'vi' ? 'vi' : 'en';
    if (persist) {
      try {
        localStorage.setItem(KEY, lang);
        localStorage.setItem('bp.language', lang);
        localStorage.setItem('bp.utopia.language', lang);
      } catch (_) {}
    }
    var toVi = lang === 'vi';
    applying = true;
    try {
      document.documentElement.lang = lang;
      translateTree(document.body, toVi);
      translateAttrs(toVi);
      if (toVi) {
        var t = EXACT[origTitle] || translatePattern(origTitle);
        if (t) document.title = t;
      } else {
        document.title = origTitle;
      }
      updateButtons();
    } finally {
      applying = false;
      document.documentElement.classList.remove('ob-i18n-pending');
    }
  }

  function mountToggle() {
    var path = location.pathname || '/';
    if (path !== '/' && path !== '/index.html') return;
    if (document.getElementById('obLangToggle')) return;
    var wrap = document.createElement('div');
    wrap.id = 'obLangToggle';
    wrap.className = 'ob-lang-toggle';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Language');
    wrap.innerHTML =
      '<button type="button" data-ob-lang="vi" aria-pressed="false" title="Tiếng Việt">VI</button>' +
      '<button type="button" data-ob-lang="en" aria-pressed="false" title="English">EN</button>';
    wrap.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest('button[data-ob-lang]');
      if (!btn) return;
      applyLang(btn.getAttribute('data-ob-lang'), true);
    });

    var row = document.querySelector('#obNav .ob-row') || document.querySelector('header .ob-row') || document.querySelector('header');
    if (row) {
      row.appendChild(wrap);
    } else {
      wrap.style.position = 'fixed';
      wrap.style.top = '10px';
      wrap.style.right = '10px';
      wrap.style.zIndex = '9999';
      document.body.appendChild(wrap);
    }
  }

  function watchDynamic() {
    var obs = new MutationObserver(function () {
      if (applying || lang !== 'vi') return;
      applying = true;
      try {
        translateTree(document.body, true);
        translateAttrs(true);
      } finally {
        applying = false;
      }
    });
    if (document.body) {
      obs.observe(document.body, { childList: true, characterData: true, subtree: true });
    }
  }

  function boot() {
    mountToggle();
    applyLang(lang, false);
    watchDynamic();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
