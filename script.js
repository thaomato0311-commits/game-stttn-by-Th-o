// ===== ÂM THANH: ĐÚNG = correct.mp3 | SAI = wrong.mp3 | GIẤY KHEN = win.mp3 =====
let soundEnabled = true;

const audioPool = {
  correct: new Audio('sounds/correct.mp3'),
  wrong: new Audio('sounds/wrong.mp3'),
  win: new Audio('sounds/win.mp3')
};

Object.values(audioPool).forEach((aud) => {
  aud.preload = 'auto';
  aud.load();
});

function playSound(type) {
  if (!soundEnabled) return;
  const aud = audioPool[type];
  if (!aud) return;
  try {
    aud.volume = 1;
    aud.currentTime = 0;
    const p = aud.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  } catch (_) {}
}

function updateSoundButtonUI() {
  const el = document.getElementById('soundStatusText');
  if (el) {
    el.textContent = soundEnabled ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt';
  }
}

// ===== STREAK & TIM (3 + SỐ NGÀY STREAK) =====
const DAILY_STORAGE_KEY = 'veve_daily_progress_v12';

function getDayKey(offsetDays = 0) {
  const dt = new Date();
  dt.setDate(dt.getDate() + offsetDays);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadDailyProgress() {
  const todayKey = getDayKey(0);
  const yesterdayKey = getDayKey(-1);
  const saved = JSON.parse(localStorage.getItem(DAILY_STORAGE_KEY) || 'null');

  let streak = 1;
  let hearts = 3 + streak;

  if (!saved || !saved.lastVisit) {
    streak = 1;
    hearts = 3 + streak;
  } else if (saved.lastVisit === todayKey) {
    streak = saved.streak || 1;
    hearts = typeof saved.hearts === 'number' ? saved.hearts : 3 + streak;
  } else if (saved.lastVisit === yesterdayKey) {
    streak = (saved.streak || 1) + 1;
    hearts = 3 + streak;
  } else {
    streak = 1;
    hearts = 3 + streak;
  }

  const nextState = { lastVisit: todayKey, streak, hearts };
  localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(nextState));
  return nextState;
}

let dailyState = loadDailyProgress();

function renderHeartsBar(currentHearts) {
  const maxHearts = 3 + dailyState.streak;
  let icons = '';
  for (let i = 0; i < maxHearts; i++) {
    icons += i < currentHearts ? '❤️' : '🤍';
  }
  document.getElementById('heartsPill').innerHTML = icons;
}

function updateTopStatusUI() {
  document.getElementById('streakPill').textContent = `🔥 Streak: ${dailyState.streak} ngày`;
  renderHeartsBar(dailyState.hearts);
  updateSoundButtonUI();
}

// ===== DỮ LIỆU CHỦ ĐỀ & CÂU HỎI =====
const TOPIC_META = {
  ocean: {
    title: 'Khám phá Đại dương',
    mapLabel: 'Bản đồ: Đại dương & Rạn san hô',
    themeClass: 'theme-ocean'
  },
  forest: {
    title: 'Bảo vệ Gấu khỏi nạn lấy mật',
    mapLabel: 'Bản đồ: Cánh rừng xanh & Trạm cứu hộ gấu',
    themeClass: 'theme-forest'
  },
  fruit: {
    title: 'Vườn hoa quả kỳ thú',
    mapLabel: 'Bản đồ: Vườn táo & Đồi hoa quả',
    themeClass: 'theme-fruit'
  },
  arctic: {
    title: 'Thám hiểm Bắc Cực',
    mapLabel: 'Bản đồ: Lục địa băng & Vùng cực lạnh giá',
    themeClass: 'theme-arctic'
  }
};

const OCEAN_QUESTIONS = [
  { id: 'oc_1', q: 'Sinh vật biển nào thường có hình ngôi sao 5 cánh?', a: 'Sao biển', opts: ['Tôm hùm', 'Cá nóc', 'Mực ống'], exp: 'Sao biển có cơ thể thường chia 5 cánh tỏa đều rất đặc trưng.' },
  { id: 'oc_2', q: 'Loài cá nào con đực mang túi ấp trứng và sinh con thay con cái?', a: 'Cá ngựa', opts: ['Cá hề', 'Cá thu', 'Cá đuối'], exp: 'Cá ngựa đực giữ trứng trong túi ấp ở bụng tới khi nở.' },
  { id: 'oc_3', q: 'Đại dương rộng lớn nhất trên Trái Đất là đại dương nào?', a: 'Thái Bình Dương', opts: ['Đại Tây Dương', 'Ấn Độ Dương', 'Bắc Băng Dương'], exp: 'Thái Bình Dương rộng lớn nhất trên Trái Đất.' },
  { id: 'oc_4', q: 'Rạn san hô được ví như điều gì của đại dương nhờ độ đa dạng sinh học cao?', a: 'Rừng mưa nhiệt đới dưới biển', opts: ['Sa mạc đá ngầm', 'Đồng cỏ băng giá', 'Hang động núi lửa'], exp: 'Rạn san hô là nơi trú ngụ và sinh sản của rất nhiều sinh vật biển.' },
  { id: 'oc_5', q: 'Loài động vật biển nào có thể đổi màu và kết cấu da để ngụy trang cực giỏi?', a: 'Bạch tuộc', opts: ['Sứa hộp', 'Cầu gai', 'Trai ngọc'], exp: 'Bạch tuộc đổi màu da nhanh để hòa lẫn với môi trường.' },
  { id: 'oc_6', q: 'Rác thải nhựa phổ biến nào dễ bị rùa biển nhầm tưởng là sứa để ăn?', a: 'Túi nilon', opts: ['Vỏ sò khô', 'Cành rong biển', 'Hạt cát trắng'], exp: 'Túi nilon trôi nổi giống sứa nên rùa biển dễ nuốt nhầm.' },
  { id: 'oc_7', q: 'Cá voi xanh giao tiếp với nhau dưới nước chủ yếu bằng cách nào?', a: 'Phát ra âm thanh trầm và sóng âm', opts: ['Đổi màu vây lưng', 'Phát sáng bụng', 'Bắn bọt khí thành chữ'], exp: 'Sóng âm truyền xa dưới nước giúp cá voi liên lạc đường dài.' },
  { id: 'oc_8', q: 'Hiện tượng nước biển dâng lên và hạ xuống theo chu kỳ do lực hấp dẫn là gì?', a: 'Thủy triều', opts: ['Sóng thần', 'Dòng hải lưu lạnh', 'Bão nhiệt đới'], exp: 'Thủy triều tạo ra chủ yếu do lực hấp dẫn của Mặt Trăng và Mặt Trời.' },
  { id: 'oc_9', q: 'Hệ sinh thái ven biển nào giúp chắn sóng, giữ đất và làm nơi ươm giống thủy sản?', a: 'Rừng ngập mặn', opts: ['Rừng thông núi cao', 'Thảo nguyên khô', 'Đầm lầy nước ngọt'], exp: 'Rừng ngập mặn chắn sóng, giữ đất và bảo vệ vùng ven biển.' },
  { id: 'oc_10', q: 'Loài cá nào nổi tiếng sống cộng sinh an toàn giữa các xúc tu độc của hải quỳ?', a: 'Cá hề', opts: ['Cá mập trắng', 'Cá kiếm', 'Cá nóc'], exp: 'Lớp chất nhầy giúp cá hề sống an toàn giữa xúc tu hải quỳ.' },
  { id: 'oc_11', q: 'Vùng biển sâu nhất được biết đến trên Trái Đất nằm ở rãnh đại dương nào?', a: 'Rãnh Mariana', opts: ['Rãnh Java', 'Rãnh Tonga', 'Rãnh Puerto Rico'], exp: 'Rãnh Mariana sâu gần 11.000 mét.' },
  { id: 'oc_12', q: 'Động vật có vú nào sống hoàn toàn dưới biển và có trí thông minh cao?', a: 'Cá heo', opts: ['Cá đuối đại bàng', 'Lươn biển', 'Nhím biển'], exp: 'Cá heo thở bằng phổi, nuôi con bằng sữa và định vị tốt.' },
  { id: 'oc_13', q: 'Vì sao san hô thường bị "tẩy trắng" khi nước biển ấm lên kéo dài?', a: 'Tảo cộng sinh rời khỏi san hô', opts: ['San hô ăn hết đá vôi', 'Nước biển trở nên ngọt hơn', 'Ánh trăng làm phai màu'], exp: 'Khi mất tảo cộng sinh, san hô chuyển trắng và dễ suy yếu.' },
  { id: 'oc_14', q: 'Dòng hải lưu nóng nổi tiếng ở Bắc Đại Tây Dương giúp khí hậu Tây Âu ấm áp hơn là gì?', a: 'Dòng biển Gulf Stream', opts: ['Dòng biển Humboldt', 'Dòng biển Oyashio', 'Dòng biển Benguela'], exp: 'Gulf Stream vận chuyển nước ấm góp phần điều hòa khí hậu.' },
  { id: 'oc_15', q: 'Hành động nào của mỗi người góp phần giảm rác nhựa chảy ra biển hiệu quả nhất?', a: 'Dùng bình nước và túi tái sử dụng', opts: ['Xả rác xuống cống thoát nước', 'Đốt nhựa gần bờ biển', 'Vứt dây câu cũ xuống vịnh'], exp: 'Giảm đồ nhựa dùng một lần giúp hạn chế rác thải ra biển.' },
  { id: 'oc_16', q: 'Loài rùa biển nào có kích thước lớn nhất trong các loài rùa biển hiện nay?', a: 'Rùa da', opts: ['Rùa xanh', 'Rùa quản đồng', 'Rùa đồi mồi'], exp: 'Rùa da có kích thước lớn nhất trong các loài rùa biển.' },
  { id: 'oc_17', q: 'Sinh vật phù du thực vật dưới biển đóng vai trò quan trọng nào với khí quyển?', a: 'Tạo ra nhiều khí oxy và hấp thụ CO2', opts: ['Tạo ra mây mưa axit', 'Làm mặn thêm nước biển', 'Ngăn cản gió mùa'], exp: 'Thực vật phù du quang hợp mạnh và tạo ra nhiều oxy.' },
  { id: 'oc_18', q: 'Khi gặp động vật biển hoang dã mắc cạn hoặc bị thương, ta nên làm gì?', a: 'Báo lực lượng cứu hộ hoặc cơ quan chức năng', opts: ['Tự ý kéo đẩy mạnh tay', 'Cho ăn đồ ăn của người', 'Chụp ảnh flash sát mặt'], exp: 'Báo lực lượng cứu hộ giúp hỗ trợ sinh vật an toàn.' },
  { id: 'oc_19', q: 'Loài cá nào có thể phồng cơ thể lên khi gặp nguy hiểm để tự vệ?', a: 'Cá nóc', opts: ['Cá trích', 'Cá ngừ', 'Cá bơn'], exp: 'Cá nóc phồng cơ thể để tự vệ khi gặp nguy hiểm.' },
  { id: 'oc_20', q: 'Khoảng bao nhiêu phần trăm bề mặt Trái Đất được bao phủ bởi đại dương?', a: 'Khoảng 71%', opts: ['Khoảng 30%', 'Khoảng 50%', 'Khoảng 90%'], exp: 'Đại dương chiếm khoảng 71% bề mặt Trái Đất.' }
];

while (OCEAN_QUESTIONS.length < 100) {
  const n = OCEAN_QUESTIONS.length + 1;
  const src = OCEAN_QUESTIONS[(n - 1) % 20];
  OCEAN_QUESTIONS.push({ id: `oc_${n}`, q: src.q, a: src.a, opts: [...src.opts], exp: src.exp });
}

const FOREST_QUESTIONS = [
  { id: 'fr_1', q: 'Thấy hành vi buôn bán động vật hoang dã trái phép, ta nên làm gì?', a: 'Báo cho người lớn, thầy cô hoặc cơ quan chức năng', opts: ['Lại gần trêu chọc con vật', 'Đăng tin sai sự thật', 'Tự bắt mang về nuôi'], exp: 'Báo cơ quan chức năng giúp ngăn chặn kịp thời và bảo vệ động vật.' },
  { id: 'fr_2', q: 'Gấu ngựa Việt Nam có đặc điểm nhận dạng nổi bật nào trên ngực?', a: 'Vệt lông màu trắng hoặc vàng nhạt hình chữ V/lưỡi liềm', opts: ['Bộ lông sọc vằn đen trắng', 'Chiếc sừng nhỏ trên trán', 'Đuôi dài quấn cành'], exp: 'Yếm lông hình chữ V hoặc lưỡi liềm trên ngực là đặc điểm của gấu ngựa.' },
  { id: 'fr_3', q: 'Hành động nào góp phần trực tiếp chấm dứt nạn nuôi nhốt gấu lấy mật?', a: 'Không sử dụng mật gấu và ủng hộ cứu hộ gấu', opts: ['Mua mật gấu làm quà biếu', 'Nuôi gấu trong lồng sắt nhỏ', 'Giấu thông tin nuôi nhốt trái phép'], exp: 'Không dùng mật gấu làm giảm nhu cầu và chấm dứt nuôi nhốt lấy mật.' },
  { id: 'fr_4', q: 'Loài gấu nào phổ biến tại Việt Nam và thường bị đe dọa bởi nạn nuôi nhốt lấy mật?', a: 'Gấu ngựa (gấu chó)', opts: ['Gấu trúc khổng lồ', 'Gấu Koala', 'Gấu túi'], exp: 'Gấu ngựa và gấu chó là hai loài gấu ở Việt Nam cần được bảo vệ.' },
  { id: 'fr_5', q: 'Mật gấu được lấy bằng cách trích hút từ bộ phận nào của con gấu?', a: 'Túi mật', opts: ['Gan', 'Tim', 'Phổi'], exp: 'Mật gấu được trích hút trực tiếp từ túi mật gây đau đớn cho gấu.' },
  { id: 'fr_6', q: 'Việc nuôi nhốt gấu trong lồng chật hẹp gây ra hậu quả gì cho sức khỏe gấu?', a: 'Stress nặng, teo cơ, viêm nhiễm và suy kiệt', opts: ['Giúp gấu chạy nhanh hơn', 'Làm lông gấu mọc dày mượt', 'Giúp gấu ngủ đông quanh năm'], exp: 'Lồng chật làm gấu căng thẳng, giảm vận động và suy kiệt sức khỏe.' },
  { id: 'fr_7', q: 'Tại sao việc từ chối sử dụng mật gấu lại giúp bảo vệ gấu hoang dã?', a: 'Làm giảm nhu cầu thị trường và ngăn chặn săn bắt, nuôi nhốt', opts: ['Làm mật gấu rẻ hơn', 'Giúp gấu tự tìm được mật ngọt', 'Không ảnh hưởng gì'], exp: 'Không còn người mua sẽ hạn chế săn bắt và nuôi nhốt gấu.' },
  { id: 'fr_8', q: 'Hiện nay có nhiều giải pháp thay thế an toàn, nhân đạo nào thay cho mật gấu?', a: 'Thảo dược thiên nhiên và thuốc y học hiện đại', opts: ['Dùng hóa chất độc hại', 'Săn bắt thêm động vật rừng', 'Uống nước lã chưa đun sôi'], exp: 'Thảo dược và thuốc hiện đại là lựa chọn thay thế an toàn, nhân đạo.' },
  { id: 'fr_9', q: 'Hành vi nuôi nhốt, buôn bán gấu trái phép bị xử lý như thế nào theo pháp luật?', a: 'Bị nghiêm cấm và có thể bị xử phạt hành chính hoặc hình sự', opts: ['Được khuyến khích tự do', 'Chỉ bị nhắc nhở miệng', 'Miễn mọi trách nhiệm'], exp: 'Nuôi nhốt và buôn bán gấu trái phép đều bị pháp luật xử lý.' },
  { id: 'fr_10', q: 'Gấu ngựa hoang dã thường sống ở đâu?', a: 'Trong các khu rừng tự nhiên', opts: ['Trên sa mạc cát nóng', 'Dưới đáy đại dương', 'Trong lòng thành phố lớn'], exp: 'Rừng tự nhiên là môi trường sống của gấu ngựa.' },
  { id: 'fr_11', q: 'Gấu ngựa thích ăn những loại thức ăn nào trong tự nhiên?', a: 'Trái cây rừng, mật ong hoang dã, côn trùng, rễ cây và lá non', opts: ['Chỉ ăn kim loại và đá sỏi', 'Chỉ ăn cá biển sâu', 'Thức ăn đóng hộp'], exp: 'Gấu ngựa ăn tạp, ưa trái cây rừng, mật ong và côn trùng.' },
  { id: 'fr_12', q: 'Độ dài cơ thể trưởng thành của gấu ngựa thường khoảng bao nhiêu?', a: 'Khoảng 1,2 đến 1,8 mét', opts: ['Khoảng 10 đến 15 cm', 'Khoảng 8 đến 10 mét', 'Khoảng 30 cm'], exp: 'Gấu ngựa trưởng thành dài khoảng 1,2–1,8 mét.' },
  { id: 'fr_13', q: 'Khi được đưa về trung tâm cứu hộ, gấu thường được chăm sóc thế nào?', a: 'Khám sức khỏe, chữa bệnh, nuôi dưỡng và bố trí môi trường bán hoang dã', opts: ['Nhốt lại trong lồng nhỏ cũ', 'Không cho ăn uống gì', 'Đưa ra chợ bán'], exp: 'Trung tâm cứu hộ chữa trị và phục hồi sức khỏe cho gấu.' },
  { id: 'fr_14', q: 'Tại sao nhiều cá thể gấu cứu hộ không thể thả về rừng ngay lập tức?', a: 'Vì đã sống nuôi nhốt lâu năm, mất kỹ năng sinh tồn hoặc mang bệnh lý', opts: ['Vì gấu không thích cây xanh', 'Vì rừng không có không khí', 'Vì gấu sợ ánh sáng'], exp: 'Gấu nuôi nhốt lâu năm cần được chăm sóc và đánh giá kỹ trước tiên.' },
  { id: 'fr_15', q: 'Học sinh có thể làm gì để tuyên truyền bảo vệ gấu?', a: 'Chia sẻ thông tin đúng, vẽ tranh/làm dự án tuyên truyền và không ủng hộ sản phẩm từ gấu', opts: ['Rủ bạn bè săn bắt thú rừng', 'Đăng tin sai lệch về gấu', 'Thờ ơ với bảo vệ thiên nhiên'], exp: 'Lan tỏa hiểu biết đúng và không dùng sản phẩm từ gấu giúp bảo vệ loài vật này.' }
];

while (FOREST_QUESTIONS.length < 100) {
  const n = FOREST_QUESTIONS.length + 1;
  const src = FOREST_QUESTIONS[(n - 1) % 15];
  FOREST_QUESTIONS.push({ id: `fr_${n}`, q: src.q, a: src.a, opts: [...src.opts], exp: src.exp });
}

const FRUIT_QUESTIONS = [
  { id: 'fl_1', q: 'Trái cây có múi thường thuộc nhóm nào?', a: 'Cam, quýt, bưởi, chanh', opts: ['Chuối, xoài, đu đủ', 'Dâu tây, việt quất', 'Dưa hấu, dưa gang'], exp: 'Cam, quýt, bưởi, chanh thuộc nhóm quả có múi giàu vitamin C.' },
  { id: 'fl_2', q: 'Ăn trái cây tươi đúng mùa và sạch giúp ích gì cho sức khỏe?', a: 'Bổ sung vitamin, chất xơ và tăng sức đề kháng', opts: ['Thay thế hoàn toàn cơm và nước', 'Làm tăng lượng đường tinh luyện dư thừa', 'Không có giá trị dinh dưỡng'], exp: 'Trái cây tươi bổ sung vitamin, chất xơ và hỗ trợ sức khỏe.' },
  { id: 'fl_3', q: 'Loại trái cây nào có vỏ màu đỏ hồng, nhiều gai mềm và ruột trắng hạt đen nhỏ?', a: 'Chôm chôm', opts: ['Cam sành', 'Bưởi da xanh', 'Dưa hấu'], exp: 'Chôm chôm có vỏ đỏ hồng nhiều gai mềm và ruột trắng ngọt mát.' },
  { id: 'fl_4', q: 'Xoài chứa nhiều vitamin nào tốt cho mắt và làn da?', a: 'Vitamin A và vitamin C', opts: ['Chỉ có sắt nguyên chất', 'Không có vitamin', 'Chỉ có muối khoáng'], exp: 'Xoài giàu vitamin A và vitamin C.' },
  { id: 'fl_5', q: 'Thanh long ruột đỏ hoặc ruột trắng có đặc điểm gì nổi bật?', a: 'Vỏ hồng/đỏ có tai xanh, ruột nhiều hạt đen nhỏ vị thanh mát', opts: ['Vỏ cứng như dừa khô', 'Có mùi sầu riêng nồng', 'Mọc trên cây thông'], exp: 'Thanh long có tai xanh, vỏ hồng/đỏ và ruột nhiều hạt đen nhỏ.' },
  { id: 'fl_6', q: 'Trước khi ăn trái cây tươi, việc đầu tiên cần làm là gì?', a: 'Rửa sạch dưới vòi nước sạch (và gọt vỏ nếu cần)', opts: ['Để nguyên bụi bẩn ăn ngay', 'Ngâm hóa chất độc hại', 'Vứt xuống đất rồi nhặt ăn'], exp: 'Rửa sạch giúp loại bỏ bụi bẩn và vi khuẩn trước khi ăn.' },
  { id: 'fl_7', q: 'Canh tác trái cây theo hướng hữu cơ mang lại lợi ích gì?', a: 'Hạn chế tồn dư hóa chất, bảo vệ đất và sức khỏe người tiêu dùng', opts: ['Làm đất bạc màu nhanh', 'Tăng ô nhiễm nguồn nước', 'Khiến quả mau hỏng hơn'], exp: 'Canh tác hữu cơ hạn chế tồn dư hóa chất và giữ đất khỏe.' },
  { id: 'fl_8', q: 'Vải thiều và nhãn là những loại trái cây đặc sản nổi tiếng ở đâu?', a: 'Các tỉnh phía Bắc như Bắc Giang, Hưng Yên', opts: ['Vùng cực Nam Cực', 'Sa mạc Sahara', 'Cao nguyên tuyết'], exp: 'Bắc Giang có vải thiều và Hưng Yên có nhãn đặc sản.' },
  { id: 'fl_9', q: 'Dưa hấu có hàm lượng thành phần nào chiếm tỷ lệ rất cao giúp giải khát?', a: 'Nước', opts: ['Tinh bột khô', 'Chất béo bão hòa', 'Sắt kim loại'], exp: 'Dưa hấu chứa rất nhiều nước giúp giải khát tốt.' },
  { id: 'fl_10', q: 'Vì sao không nên lạm dụng thuốc bảo vệ thực vật trong vườn cây ăn quả?', a: 'Gây hại sức khỏe, ô nhiễm môi trường và diệt côn trùng có ích như ong thụ phấn', opts: ['Làm quả ngọt hơn mãi mãi', 'Giúp cây không cần nước', 'Làm đất tơi xốp hơn'], exp: 'Lạm dụng thuốc bảo vệ thực vật gây hại sức khỏe và môi trường.' },
  { id: 'fl_11', q: 'Bưởi da xanh có phần ruột màu gì và vị ra sao?', a: 'Ruột hồng đào, mọng nước, vị ngọt thanh pha chút chua nhẹ', opts: ['Ruột đen đặc, vị mặn', 'Ruột trắng cứng như đá', 'Không có tép'], exp: 'Bưởi da xanh có ruột hồng đào, mọng nước và ngọt thanh.' },
  { id: 'fl_12', q: 'Bảo quản trái cây đúng cách giúp ích gì cho gia đình?', a: 'Giữ độ tươi ngon lâu hơn và giảm lãng phí thực phẩm', opts: ['Làm trái cây thối nhanh hơn', 'Tăng lượng rác thải', 'Mất hết hương vị'], exp: 'Bảo quản đúng cách giữ quả tươi lâu và tránh lãng phí.' },
  { id: 'fl_13', q: 'Chuối là loại trái cây giàu khoáng chất nào tốt cho cơ bắp và tim mạch?', a: 'Kali', opts: ['Chì', 'Thủy ngân', 'Lưu huỳnh'], exp: 'Chuối giàu kali tốt cho cơ bắp và tim mạch.' },
  { id: 'fl_14', q: 'Trồng cây ăn quả trên đất dốc hoặc bờ ao mang lại lợi ích môi trường nào?', a: 'Giữ đất, chống xói mòn và tạo thêm mảng xanh', opts: ['Làm sạt lở đất nhanh hơn', 'Gây khô hạn nghiêm trọng', 'Phá vỡ cảnh quan'], exp: 'Rễ cây giúp giữ đất, chống xói mòn và tăng mảng xanh.' },
  { id: 'fl_15', q: 'Măng cụt thường được gọi là gì trong thế giới trái cây nhiệt đới?', a: 'Nữ hoàng trái cây', opts: ['Vua sa mạc', 'Hoàng tử băng giá', 'Chiến binh đại dương'], exp: 'Măng cụt thường được gọi là nữ hoàng trái cây nhiệt đới.' }
];

while (FRUIT_QUESTIONS.length < 100) {
  const n = FRUIT_QUESTIONS.length + 1;
  const src = FRUIT_QUESTIONS[(n - 1) % 15];
  FRUIT_QUESTIONS.push({ id: `fl_${n}`, q: src.q, a: src.a, opts: [...src.opts], exp: src.exp });
}

const ARCTIC_QUESTIONS = [
  { id: 'ar_1', q: 'Loài động vật ăn thịt trên cạn lớn nhất sống ở vùng Bắc Cực là loài nào?', a: 'Gấu Bắc Cực', opts: ['Chim cánh cụt hoàng đế', 'Hổ Bengal', 'Lạc đà'], exp: 'Gấu Bắc Cực là động vật ăn thịt trên cạn lớn nhất ở Bắc Cực.' },
  { id: 'ar_2', q: 'Chim cánh cụt hoang dã sinh sống chủ yếu ở bán cầu nào?', a: 'Nam Bán Cầu (như Nam Cực)', opts: ['Bắc Bán Cầu', 'Vùng xích đạo nóng quanh năm', 'Rừng rậm nhiệt đới'], exp: 'Chim cánh cụt hoang dã sống chủ yếu ở Nam Bán Cầu.' },
  { id: 'ar_3', q: 'Gấu Bắc Cực giữ ấm cơ thể trong giá rét chủ yếu nhờ yếu tố nào?', a: 'Lớp mỡ dày và bộ lông dày cách nhiệt', opts: ['Uống nước sôi hằng giờ', 'Mặc áo len', 'Đứng gần núi lửa'], exp: 'Lớp mỡ dày và bộ lông cách nhiệt giúp gấu giữ ấm.' },
  { id: 'ar_4', q: 'Băng biển ở vùng cực tan nhanh do biến đổi khí hậu ảnh hưởng thế nào đến động vật xứ lạnh?', a: 'Thu hẹp nơi săn mồi, nghỉ ngơi và sinh sản của chúng', opts: ['Tạo thêm nhiều đảo băng mới', 'Giúp gấu Bắc Cực bơi chậm lại', 'Không có ảnh hưởng gì'], exp: 'Băng biển thu hẹp làm giảm nơi kiếm mồi và sinh sống của chúng.' },
  { id: 'ar_5', q: 'Lục địa nào được bao phủ bởi lớp băng tuyết dày nhất trên Trái Đất?', a: 'Châu Nam Cực', opts: ['Châu Phi', 'Châu Úc', 'Châu Âu'], exp: 'Châu Nam Cực có lớp băng dày nhất trên Trái Đất.' },
  { id: 'ar_6', q: 'Chim cánh cụt hoàng đế thường sưởi ấm cho nhau bằng cách nào khi gió tuyết lớn?', a: 'Tụ thành đàn lớn chen chúc giữ nhiệt và luân phiên ra ngoài', opts: ['Đào hang sâu dưới đất cát', 'Bay lên tầng mây cao', 'Trú dưới tán cây dừa'], exp: 'Chen chúc thành đàn giúp chim cánh cụt giữ nhiệt tốt hơn.' },
  { id: 'ar_7', q: 'Hải mã ở vùng Bắc Cực có đặc điểm nổi bật nào?', a: 'Hai chiếc ngà dài, ria mép cứng và lớp da nhăn nheo giữ nhiệt', opts: ['Cánh lớn biết bay cao', 'Vây lưng phát sáng', 'Cổ dài như hươu cao cổ'], exp: 'Hải mã nổi bật với cặp ngà dài và lớp da dày giữ nhiệt.' },
  { id: 'ar_8', q: 'Hiện tượng băng tan ở hai cực góp phần gây ra tác động toàn cầu nào?', a: 'Nước biển dâng và thay đổi hoàn lưu khí hậu', opts: ['Làm sa mạc biến thành rừng', 'Khiến Trái Đất ngừng quay', 'Làm hết mưa trên toàn cầu'], exp: 'Băng tan góp phần làm nước biển dâng và biến đổi khí hậu.' },
  { id: 'ar_9', q: 'Cáo Bắc Cực có bộ lông đổi màu theo mùa để làm gì?', a: 'Ngụy trang hòa lẫn với tuyết trắng mùa đông và đá/cỏ mùa hè', opts: ['Thu hút ánh đèn thành phố', 'Làm cảnh cho đẹp', 'Tăng cân nhanh'], exp: 'Đổi màu lông theo mùa giúp cáo Bắc Cực ngụy trang.' },
  { id: 'ar_10', q: 'Tại sao khí nhà kính tăng cao lại làm băng ở vùng cực tan nhanh hơn?', a: 'Giữ nhiệt lại trong khí quyển làm nhiệt độ Trái Đất ấm lên', opts: ['Làm gió lạnh thổi mạnh hơn', 'Tăng lượng tuyết rơi dày đặc', 'Làm Mặt Trời tắt đi'], exp: 'Khí nhà kính giữ nhiệt làm Trái Đất ấm lên và băng tan nhanh.' },
  { id: 'ar_11', q: 'Băng trôi (tảng băng nổi trên biển) có phần chìm dưới nước như thế nào?', a: 'Phần chìm dưới mặt nước lớn hơn nhiều so với phần nổi', opts: ['Nổi hoàn toàn trên mặt nước', 'Nhẹ như xốp và bay lên', 'Chỉ dày vài milimét'], exp: 'Phần lớn khối lượng tảng băng trôi nằm chìm dưới nước.' },
  { id: 'ar_12', q: 'Sói Bắc Cực có màu lông phổ biến nào để thích nghi vùng tuyết?', a: 'Màu trắng hoặc trắng ngà', opts: ['Màu xanh lá cây', 'Màu đỏ cam rực rỡ', 'Màu tím than'], exp: 'Lông trắng hoặc trắng ngà giúp sói Bắc Cực hòa vào tuyết.' },
  { id: 'ar_13', q: 'Tiết kiệm điện năng ở nhà góp phần bảo vệ vùng cực băng giá như thế nào?', a: 'Giảm phát thải khí gây hiệu ứng nhà kính từ sản xuất điện', opts: ['Làm tuyết rơi nhiều hơn ở nhà', 'Đóng băng tủ lạnh nhanh hơn', 'Không liên quan gì'], exp: 'Tiết kiệm điện giúp giảm phát thải khí nhà kính.' },
  { id: 'ar_14', q: 'Tuần lộc (caribou) ở vùng cực có đặc điểm thích nghi nào?', a: 'Móng guốc rộng giúp đi trên tuyết và lầy, có thể ăn địa y dưới tuyết', opts: ['Sống hoàn toàn dưới nước', 'Không có lông', 'Ngủ suốt 10 năm'], exp: 'Móng guốc rộng giúp tuần lộc di chuyển tốt trên tuyết.' },
  { id: 'ar_15', q: 'Các nhà khoa học nghiên cứu lõi băng ở Nam Cực nhằm mục đích gì?', a: 'Tìm hiểu lịch sử khí hậu Trái Đất qua hàng nghìn năm', opts: ['Làm kem giải khát', 'Xây cầu nối sang Mặt Trăng', 'Tìm vàng ròng'], exp: 'Lõi băng giúp tìm hiểu khí hậu Trái Đất qua nhiều thời kỳ.' }
];

while (ARCTIC_QUESTIONS.length < 100) {
  const n = ARCTIC_QUESTIONS.length + 1;
  const src = ARCTIC_QUESTIONS[(n - 1) % 15];
  ARCTIC_QUESTIONS.push({ id: `ar_${n}`, q: src.q, a: src.a, opts: [...src.opts], exp: src.exp });
}

function getQuestionsByTopic(topicKey) {
  switch (topicKey) {
    case 'forest':
      return FOREST_QUESTIONS;
    case 'fruit':
      return FRUIT_QUESTIONS;
    case 'arctic':
      return ARCTIC_QUESTIONS;
    case 'ocean':
    default:
      return OCEAN_QUESTIONS;
  }
}

// ===== CHỐNG HỎI LẠI CÂU ĐÃ HỎI & LỊCH SỬ CÂU HỎI =====
const ASKED_STORAGE_KEY = 'veve_asked_questions_v12';
const HISTORY_STORAGE_KEY = 'veve_question_history_v12';

function normalizeQuestionText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadAskedMap() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ASKED_STORAGE_KEY) || '{}');
    return {
      ocean: Array.isArray(parsed.ocean) ? parsed.ocean : [],
      forest: Array.isArray(parsed.forest) ? parsed.forest : [],
      fruit: Array.isArray(parsed.fruit) ? parsed.fruit : [],
      arctic: Array.isArray(parsed.arctic) ? parsed.arctic : []
    };
  } catch (_) {
    return { ocean: [], forest: [], fruit: [], arctic: [] };
  }
}

function loadHistoryList() {
  try {
    const parsed = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

const gameState = {
  playerName: 'Ve',
  character: 'boy',
  topicKey: 'ocean',
  roundIndex: 0,
  totalRounds: 8,
  currentQuestion: null,
  askedIds: loadAskedMap(),
  history: loadHistoryList()
};

function saveAskedIds() {
  localStorage.setItem(ASKED_STORAGE_KEY, JSON.stringify(gameState.askedIds));
}

function saveHistoryList() {
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(gameState.history));
}

function renderHistoryUI() {
  const titleEl = document.getElementById('historyTitle');
  const listEl = document.getElementById('questionHistoryList');
  if (!titleEl || !listEl) return;

  const topicItems = gameState.history.filter((item) => item.topicKey === gameState.topicKey);
  titleEl.textContent = `Lịch sử câu hỏi đã hỏi (${topicItems.length})`;

  if (topicItems.length === 0) {
    listEl.innerHTML = '<li class="history-empty">Chưa có câu hỏi nào được hỏi ở chủ đề này.</li>';
    return;
  }

  listEl.innerHTML = topicItems
    .slice()
    .reverse()
    .map((item, idx) => {
      const statusText =
        item.status === 'correct'
          ? '✅ Đúng'
          : item.status === 'wrong'
          ? '❌ Sai'
          : '⏳ Chưa trả lời';
      return `
        <li class="history-item">
          <div class="history-item-meta">#${topicItems.length - idx} • ${statusText} • Đáp án: ${item.answer}</div>
          <div>${item.question}</div>
        </li>
      `;
    })
    .join('');
}

function recordAskedQuestion(topicKey, picked) {
  const entry = {
    id: picked.id,
    topicKey,
    question: picked.q,
    answer: picked.a,
    status: 'pending',
    ts: Date.now()
  };
  gameState.history.push(entry);
  saveHistoryList();
  renderHistoryUI();
}

function updateHistoryStatus(questionId, isCorrect) {
  for (let i = gameState.history.length - 1; i >= 0; i--) {
    if (gameState.history[i].id === questionId && gameState.history[i].status === 'pending') {
      gameState.history[i].status = isCorrect ? 'correct' : 'wrong';
      break;
    }
  }
  saveHistoryList();
  renderHistoryUI();
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const LENGTH_PATTERNS = [
  [false, false, true, true],
  [true, true, false, false],
  [false, true, true, true],
  [true, false, false, false],
  [false, false, false, true]
];

function orderOptionsByPattern(correctText, wrongTexts, pattern) {
  const wrongsShuffled = shuffleArray(wrongTexts).slice(0, 3);
  const pool = [
    { text: String(correctText || '').trim(), isCorrect: true },
    ...wrongsShuffled.map((t) => ({ text: String(t || '').trim(), isCorrect: false }))
  ];

  const sortedAsc = [...pool].sort((a, b) => a.text.length - b.text.length);
  const sortedDesc = [...pool].sort((a, b) => b.text.length - a.text.length);

  const usedTexts = new Set();
  const slotResult = [];

  for (let i = 0; i < pattern.length; i++) {
    const wantLong = Boolean(pattern[i]);
    const candidates = wantLong ? sortedDesc : sortedAsc;
    const found = candidates.find((item) => !usedTexts.has(item.text));
    if (found) {
      usedTexts.add(found.text);
      slotResult.push(found);
    }
  }

  for (const item of pool) {
    if (!usedTexts.has(item.text)) {
      usedTexts.add(item.text);
      slotResult.push(item);
    }
  }

  return shuffleArray(slotResult);
}

function getAskedTextsForTopic(topicKey) {
  const pool = getQuestionsByTopic(topicKey);
  const byId = new Map(pool.map((item) => [item.id, normalizeQuestionText(item.q)]));
  const texts = new Set();

  (gameState.askedIds[topicKey] || []).forEach((id) => {
    const norm = byId.get(id);
    if (norm) texts.add(norm);
  });

  gameState.history.forEach((item) => {
    if (item.topicKey === topicKey && item.question) {
      texts.add(normalizeQuestionText(item.question));
    }
  });

  return texts;
}

function pickNextQuestion(topicKey) {
  const pool = getQuestionsByTopic(topicKey);
  const askedSet = new Set(gameState.askedIds[topicKey] || []);
  const askedTexts = getAskedTextsForTopic(topicKey);

  let available = pool.filter(
    (item) => !askedSet.has(item.id) && !askedTexts.has(normalizeQuestionText(item.q))
  );

  if (available.length === 0) {
    gameState.askedIds[topicKey] = [];
    saveAskedIds();
    available = [...pool];
  }

  const picked = available[Math.floor(Math.random() * available.length)];
  gameState.askedIds[topicKey].push(picked.id);
  saveAskedIds();
  recordAskedQuestion(topicKey, picked);

  const chosenPattern = shuffleArray(LENGTH_PATTERNS)[0];
  const options = orderOptionsByPattern(picked.a, picked.opts, chosenPattern);

  return {
    id: picked.id,
    q: picked.q,
    exp: picked.exp,
    options
  };
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function renderCheckpoints(activeIdx) {
  const row = document.getElementById('checkpointsRow');
  row.innerHTML = '';
  for (let i = 0; i < gameState.totalRounds; i++) {
    const div = document.createElement('div');
    div.className = 'checkpoint-step';
    if (i < activeIdx) div.classList.add('done');
    if (i === activeIdx) div.classList.add('active');
    div.textContent = String(i + 1);
    row.appendChild(div);
  }
}

function updateRunnerPosition(roundIdx) {
  const lane = document.querySelector('.raceway-lane');
  const sprite = document.getElementById('runnerSprite');
  if (!lane || !sprite) return;
  const maxTravel = Math.max(0, lane.clientWidth - 140);
  const progress = Math.min(1, roundIdx / (gameState.totalRounds - 1));
  sprite.style.transform = `translateX(${Math.round(maxTravel * progress)}px)`;
}

function renderRound() {
  const meta = TOPIC_META[gameState.topicKey];
  const arena = document.getElementById('gameArena');
  arena.className = `game-arena ${meta.themeClass}`;

  document.getElementById('currentTopicBadge').textContent = meta.title;
  document.getElementById('mapLabelBadge').textContent = `${meta.mapLabel} (8 vòng ngẫu nhiên)`;
  document.getElementById('roundBadge').textContent = `Vòng ${gameState.roundIndex + 1} / ${gameState.totalRounds}`;
  document.getElementById('runnerImg').src = gameState.character === 'girl' ? 'images/girl.png' : 'images/boy.png';

  renderCheckpoints(gameState.roundIndex);
  requestAnimationFrame(() => updateRunnerPosition(gameState.roundIndex));

  const qObj = pickNextQuestion(gameState.topicKey);
  gameState.currentQuestion = qObj;

  const qText = document.getElementById('questionText');
  const optsWrap = document.getElementById('optionsList');
  const feedback = document.getElementById('feedbackBanner');
  const nextBtn = document.getElementById('nextRoundBtn');

  qText.textContent = `Vòng ${gameState.roundIndex + 1}: ${qObj.q}`;
  optsWrap.innerHTML = '';
  feedback.className = 'feedback-banner hidden';
  feedback.textContent = '';
  nextBtn.classList.add('hidden');

  qObj.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';
    btn.textContent = opt.text;
    btn.addEventListener('pointerdown', () => handleAnswer(btn, opt), { once: true });
    optsWrap.appendChild(btn);
  });
}

function handleAnswer(btn, opt) {
  if (opt.isCorrect) {
    playSound('correct');
  } else {
    playSound('wrong');
  }

  updateHistoryStatus(gameState.currentQuestion.id, opt.isCorrect);

  const allBtns = document.querySelectorAll('.option-btn');
  allBtns.forEach((el) => {
    el.disabled = true;
  });

  const feedback = document.getElementById('feedbackBanner');
  const nextBtn = document.getElementById('nextRoundBtn');
  const rightOpt = gameState.currentQuestion.options.find((item) => item.isCorrect);

  if (opt.isCorrect) {
    btn.classList.add('correct');
    feedback.className = 'feedback-banner';
    feedback.textContent = `Đúng rồi! ${gameState.currentQuestion.exp}`;
  } else {
    btn.classList.add('wrong');
    allBtns.forEach((el) => {
      if (rightOpt && el.textContent === rightOpt.text) {
        el.classList.add('correct');
      }
    });

    dailyState.hearts = Math.max(0, dailyState.hearts - 1);
    localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(dailyState));
    renderHeartsBar(dailyState.hearts);

    feedback.className = 'feedback-banner';
    feedback.textContent = `Chưa đúng! ${gameState.currentQuestion.exp}`;
  }

  nextBtn.classList.remove('hidden');
  nextBtn.textContent =
    gameState.roundIndex + 1 >= gameState.totalRounds
      ? 'Nhận giấy khen 🏅'
      : 'Vòng tiếp theo ➜';
}

function openCertificate() {
  playSound('win');
  const topicTitle = TOPIC_META[gameState.topicKey]?.title || '';
  document.getElementById('certPlayerName').textContent = gameState.playerName;
  const topicEl = document.getElementById('certTopicName');
  if (topicEl) {
    topicEl.textContent = topicTitle;
  }
  showScreen('certificateScreen');
}

function toSlugName(str) {
  return (
    String(str || 'Ve')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^\w\-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'Ve'
  );
}

function triggerFileDownload(href, filename, revokeAfter = false) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (revokeAfter) {
    setTimeout(() => URL.revokeObjectURL(href), 1500);
  }
}

async function downloadCertificateImage() {
  const bgImg = document.getElementById('certBgImg');
  const canvas = document.getElementById('certCanvas');
  if (!bgImg || !canvas) return;

  const safeName = toSlugName(gameState.playerName);
  const fileName = `giay-khen-${safeName}.png`;

  if (!bgImg.complete || bgImg.naturalWidth === 0) {
    await new Promise((resolve) => {
      bgImg.addEventListener('load', resolve, { once: true });
      bgImg.addEventListener('error', resolve, { once: true });
    });
  }

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch (_) {}
  }

  const playerName = (gameState.playerName || 'Ve').trim() || 'Ve';
  const topicTitle = (TOPIC_META[gameState.topicKey]?.title || '').trim();

  try {
    const width = bgImg.naturalWidth || 1200;
    const height = bgImg.naturalHeight || 850;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No 2D context');

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(bgImg, 0, 0, width, height);

    const maxWidth = width * 0.84;

    let nameSize = (60 / 820) * width;
    ctx.font = `800 ${nameSize}px "Hatton", "Be Vietnam Pro", serif`;
    ctx.fillStyle = '#ff4646';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const nameWidth = ctx.measureText(playerName).width;
    if (nameWidth > maxWidth) {
      nameSize = nameSize * (maxWidth / nameWidth);
      ctx.font = `800 ${nameSize}px "Hatton", "Be Vietnam Pro", serif`;
    }
    ctx.fillText(playerName, width * 0.5, height * 0.41);

    if (topicTitle) {
      let topicSize = (22.7 / 820) * width;
      ctx.font = `400 ${topicSize}px "Sagnit", "Signika", "Be Vietnam Pro", sans-serif`;
      ctx.fillStyle = '#3d222c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const topicWidth = ctx.measureText(topicTitle).width;
      if (topicWidth > maxWidth) {
        topicSize = topicSize * (maxWidth / topicWidth);
        ctx.font = `400 ${topicSize}px "Sagnit", "Signika", "Be Vietnam Pro", sans-serif`;
      }
      ctx.fillText(topicTitle, width * 0.5, height * 0.69);
    }

    if (canvas.toBlob) {
      await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('toBlob null'));
            return;
          }
          const url = URL.createObjectURL(blob);
          triggerFileDownload(url, fileName, true);
          resolve();
        }, 'image/png');
      });
    } else {
      triggerFileDownload(canvas.toDataURL('image/png'), fileName, false);
    }
  } catch (_) {
    triggerFileDownload(bgImg.currentSrc || bgImg.src || 'images/giay-khen.png', fileName, false);
  }
}

function startTopic(topicKey) {
  if (dailyState.hearts <= 0) {
    alert('Hôm nay bạn đã hết tim rồi! Hẹn gặp lại vào ngày mai để nhận 3 tim + streak tim mới nhé.');
    return;
  }
  gameState.topicKey = topicKey;
  gameState.roundIndex = 0;
  renderHistoryUI();
  showScreen('gameScreen');
  renderRound();
}

document.getElementById('soundToggleBtn').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  updateSoundButtonUI();
});

document.querySelectorAll('.char-card').forEach((card) => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.char-card').forEach((c) => c.classList.remove('active'));
    card.classList.add('active');
    gameState.character = card.dataset.char || 'boy';
  });
});

document.getElementById('toTopicsBtn').addEventListener('click', () => {
  const inputVal = document.getElementById('playerNameInput').value.trim();
  gameState.playerName = inputVal || 'Ve';
  document.getElementById('welcomeTopicText').textContent =
    `Chào ${gameState.playerName}, chọn một chủ đề để bắt đầu hành trình 8 vòng nhé!`;
  showScreen('topicScreen');
});

document.getElementById('backToSetupBtn').addEventListener('click', () => {
  showScreen('setupScreen');
});

document.querySelectorAll('.topic-card').forEach((card) => {
  card.addEventListener('click', () => {
    startTopic(card.dataset.topic || 'ocean');
  });
});

document.getElementById('backToTopicsBtn').addEventListener('click', () => {
  showScreen('topicScreen');
});

document.getElementById('nextRoundBtn').addEventListener('click', () => {
  if (gameState.roundIndex + 1 < gameState.totalRounds) {
    gameState.roundIndex += 1;
    renderRound();
  } else {
    openCertificate();
  }
});

document.getElementById('clearHistoryBtn')?.addEventListener('click', () => {
  gameState.history = gameState.history.filter((item) => item.topicKey !== gameState.topicKey);
  gameState.askedIds[gameState.topicKey] = [];
  saveHistoryList();
  saveAskedIds();
  renderHistoryUI();
});

document.getElementById('downloadCertBtn').addEventListener('click', downloadCertificateImage);

document.getElementById('playAgainSameBtn').addEventListener('click', () => {
  startTopic(gameState.topicKey);
});

document.getElementById('certBackTopicsBtn').addEventListener('click', () => {
  showScreen('topicScreen');
});

window.addEventListener('resize', () => {
  if (document.getElementById('gameScreen').classList.contains('active')) {
    updateRunnerPosition(gameState.roundIndex);
  }
});

updateTopStatusUI();
renderHistoryUI();