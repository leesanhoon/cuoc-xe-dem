// Chương 4: Nội quy sai. Đêm 19-24. Điều giả luôn đi ngược một điều thật đã học, nên suy ra được.
(function (root) {
  const node = typeof module !== 'undefined'; if (node) require('./ch3.js');
  const T = node ? require('./story.js') : root.STORY, N = root.NIGHTS, { G, nguoi, ma, TU, HOA, NHI, VESO, KHOA, BAY, DAU, TAI, MAI, DOI, DIEN, MIEU, khoaMa, o, hoi, doi, cu } = root.NV;
  const GIA = ['Khách hỏi tên thật của bạn: phải trả lời, đó là phép lịch sự.', 'Xe không đèn chạy sau: tấp vào lề cho nó qua.', 'Khách khóc: quay đầu lại dỗ.', 'Khách quen thì khỏi cần nhìn bóng.', 'Thấy miếu ba lần: tăng ga chạy cho lẹ.'];
  const AN = { id: 'an', model: 'dress', scale: 0.82, name: 'An', look: 'Váy vàng nhạt', from: 'Đầu xóm Cây Dương', to: 'Nhà của An', shirt: '#d9b75c', bottom: '#d9b75c',
    human: { name: 'An. Chú là chú chạy xe của ba con.', dest: 'Nhà con. Có đèn hiên đó chú.', late: 'Con nghe ba kêu nên con chạy ra. Mà không có ba.' } };
  const maMat = (g, late) => ({ name: 'Trên app ghi tên gì thì là tên đó.', dest: g.human.dest, late }); // kẻ mượn mặt khách quen
  const CHAU = { id: 'phuc', model: 'long', scale: 0.86, name: 'Phúc', look: 'Áo xanh dương, quần sẫm', from: 'Bãi xe tải', to: 'Nhà nội', shirt: '#3d6ea8', bottom: '#2a2f38',
    human: { name: 'Phúc. Ba con hay kêu con là Bánh Xe.', dest: 'Nhà nội con, sau bãi xe. Nội đang ngó kìa.', late: 'Con ra coi xe tải của ba. Người ta mới kéo nó lên.' } };

  N.push({
    id: 'c4d1', title: 'Đêm 19: Điều thứ mười', rules: [GIA[0]], intro: [
      'Tờ nội quy sáng nay thẳng thớm như mới ép lại. Có điều mới. Nét chữ run, giống hệt chữ Bà Hai.',
      'Bạn nhớ lời bà: "Điều đó giữ cậu, hay giữ nó?"'],
    jobs: (F) => [
      nguoi(HOA, ['Tôi chấm bài thấy lạ. Ba mươi hai đứa mà có ba mươi ba bài.', 'Bài dư không ghi tên. Đề là "Người em muốn trở thành".', 'Nó viết: "Em muốn trở thành bất cứ ai có người chờ ở nhà".', hoi('Tôi nên chấm mấy điểm?', o('Đừng chấm. Đốt đi thầy.', 'Tôi đốt rồi. Sáng ra nó lại nằm trong xấp.', { bai33: 1 }), o('Tội nó quá.', 'Ừ. Đáng sợ, mà tội.', { bai33: 2 }))]),
      ma(TU, ['noshadow', 'still'], ['keep'], ['Chạy đi cưng. Chị đi công chuyện chút.', 'Chị quên tên cưng rồi, dạo này chị lẫn.', hoi('Cưng tên gì, tên thật đó?', o('Em tên...', 'À. Phải rồi. Tên đẹp. Chị giữ cho.', null, 'fake'), o('Chị uống trà có đường không?', 'Trà... Chị phải về. Quán đóng cửa rồi.')), 'Tay lái cưng ấm ghê.'], { ans: maMat(TU, 'Chị đứng đây chờ cưng. Chờ lâu rồi. Từ hồi chưa có quán.') }),
      nguoi(TU, ['Sao mặt mày xanh lè vậy, gặp ma hả?', 'Chị? Chị ở quán từ chiều giờ, có đi đâu đâu.', 'Nó mượn mặt chị? Đồ quỷ. Có mượn thì cũng mượn lúc chị trẻ chớ.', 'Từ nay cứ hỏi chị câu trà. Chị nói gì khác thì đạp chị xuống xe.'], { must: 'Chị Tư chống nạnh giữa đường. Bóng chị dài tới tận bánh xe bạn.' }),
      nguoi(DIEN, ['Tôi tháo luôn cái bóng đèn ở cây số mười ba đem về.', 'Để trong hộc bàn. Nửa đêm nó sáng trong hộc.', 'Tôi mở ra, thấy trong bóng đèn có cái mặt nhỏ xíu. Chưa có mắt mũi gì.', 'Tôi vặn nó lại chỗ cũ rồi. Thà nó ở ngoài đường.']),
      ma(MIEU, ['float', 'pale'], ['money'], ['Điều mới không phải tôi viết.', 'Nó tập chữ tôi giỏi lắm, có chữ "phải" là nó viết sai nết.', 'Tôi không bao giờ viết "phải". Tôi chỉ viết "đừng".', 'Nhớ nghe. Người thương cậu thì dặn đừng. Nó thì bắt phải.'], { len: 1050 }),
      nguoi(G('yta'), ['Chú mất tên hôm trước nhớ lại rồi anh. Vợ chú gọi một tiếng là khóc oà.', 'Em viết tên từng bệnh nhân lên cổ tay họ, phòng khi quên.', hoi('Anh có muốn em viết cho anh không?', o('Viết đi, chỗ nào tôi dễ thấy.', 'Dạ, viết trong cổ tay áo. Đừng cho ai coi.', { ten_tay: 1 }), o('Không cần đâu.', 'Vậy em nhớ giùm anh.', { ten_tay: 2 }))], { fare: 40 }),
      nguoi(VESO, ['Hôm nay có người mua hết xấp vé của dì, trả bằng giọng con.', 'Dì hỏi "bữa trước con mua số mấy", nó nín.', F.veso ? 'Số đuôi mười ba. Con mua tờ đó, dì quên sao được.' : 'Con có mua của dì đâu. Dì gài nó đó.', 'Dì đâu có dễ gạt.']),
    ],
    outro: () => ['Bà Hai chỉ viết "đừng". Thứ kia viết "phải".', 'Bạn không gạch điều thứ mười được. Mực cứ thấm ngược lên lại.'],
    clues: () => ['Nội quy thật luôn là "đừng" hoặc bảo bạn dừng lại. Điều giả ép bạn làm thứ có lợi cho nó.', 'Thứ không tên mượn được cả mặt khách quen. Hỏi chuyện riêng để thử.'],
  }, {
    id: 'c4d2', title: 'Đêm 20: Nhường đường', env: 'rain', rules: [GIA[1], GIA[2]], intro: [
      'Hai điều mới trong một đêm. Nó đang vội.', 'Trên app, tên bạn xuất hiện hai lần trong danh sách tài xế đang chạy.'],
    jobs: (F) => [
      nguoi(MAI, ['Khoa trễ thì lo gì?', hoi('Anh trả lời đi rồi em mới lên xe.', o('Lo cơm nguội.', 'Dạ, đúng anh rồi. Em xin lỗi, em phải hỏi.', { mk_dung: 1 }), o('Lo... em chờ?', 'Gần đúng. Nhìn bóng anh thì chắc là anh. Lần sau nhớ nha.')), 'Hôm nay xe nước mía có khách tên Khoa. Người khác thôi, mà em ép cho ly đầy.']),
      ma(DAU, ['noshadow', 'wet'], ['keep'], ['Em khóc hả? Đâu có, mưa mà.', hoi('Anh quay lại nhìn em một chút được không?', o('Tôi quay lại đây.', 'Anh hiền quá. Người hiền hay ở lại dưới này.', null, 'fake'), o('Tôi nghe được, khỏi cần nhìn.', 'Anh Thìn cũng nói y vậy. Cảm ơn anh.')), 'Em tên Diệp. Có ai gọi tên em là em đi được.'], { len: 1050 }),
      nguoi(G('baove'), ['Tôi đọc tờ nội quy của cậu rồi. Điều nhường đường nghe kỳ kỳ.', 'Nó mà qua mặt cậu thì nó chạy trước. Chạy trước thì tới nhà người ta trước.', 'Tôi làm bảo vệ, tôi biết. Không ai tốt mà xin mình tránh ra.', 'Kìa, nó tới. Cậu tính sao?'], { event: 'tail', len: 1150 }),
      nguoi(CHAU, ['Chú có biết ba con không? Ba con lái xe tải.', 'Người ta nói ba ngủ gục. Giờ họ nói lại là không phải.', 'Nội khóc, mà nội cười nữa.', hoi('Ba con có thương con không chú?', o('Ba dặn chú nhớ tên con.', 'Thiệt hả? Vậy chú nói lại coi, tên gì?', { phuc_biet: 1 }), o('Ba giữ cho con cái bánh xe kem.', 'Sao chú biết! Con để dành miếng đó mà mất tiêu.', { phuc_biet: 1 }))]),
      ma(TAI, ['float', 'wet'], ['call'], ['Cậu gặp thằng Phúc rồi hả. Nó cao chưa?', 'Người ta kéo xe tôi lên rồi. Tôi đứng coi.', 'Xe đi rồi mà tôi còn kẹt đây. Nó giữ cái tên.', 'Đức. Cậu nói với nội thằng nhỏ, kêu tôi về ăn cơm một tiếng.'], { len: 1050 }),
      nguoi(G('nhau'), ['Chú mất việc rồi. Ngày đầu tiên chú ngủ tới bảy giờ.', 'Chú đi từng nhà anh em tài xế, trả lại giấy tờ bảo hiểm.', 'Nhà thứ sáu thì có người giống cháu ra mở cửa.', 'Chú hỏi cháu nói gì với chú đêm đầu tiên. Nó mời chú vô nhà. Chú chạy.']),
      nguoi(BAY, ['Tôi nghe cậu tụng ngoài sân lúc bốn giờ sáng. Cậu đâu biết tụng.', 'Nó tụng đúng từng chữ, mà không có hơi.', hoi('Cậu nghĩ nó muốn gì ở cửa chùa?', o('Nó muốn vô.', 'Vô thì vô. Tôi quét sân cho nó đi. Mà nó không dám.', { nghe_kinh: 1 }), o('Nó muốn bắt chước thầy.', 'Vậy ráng bắt chước cái tốt.', { nghe_kinh: 1 }))]),
    ],
    outro: (F) => ['Danh sách tài xế: bạn đang chạy ở quận bên kia, bốn sao chín, vừa nhận một cuốc.', 'Khách của cuốc đó không bao giờ đánh giá.'],
    clues: () => ['Có một tài xế thứ hai mang tên bạn trên app.', 'Anh Đức đi được nếu người nhà gọi tên anh về ăn cơm.', 'Ngọc Diệp chỉ cần có người gọi đúng tên.'],
  }, {
    id: 'c4d3', title: 'Đêm 21: Khách quen', env: 'fog', rules: [GIA[3]], intro: [
      'Điều mới sáng nay trái ngược với điều "Khách quen cũng phải nhìn bóng". Cả hai nằm sát nhau trên giấy.',
      'Một trong hai điều có mùi bùn.'],
    jobs: (F) => [
      ma(HOA, ['noshadow'], ['call', 'keep'], ['Cậu cứ chạy từ từ, tôi không vội.', 'Tôi chấm bài. Ba mươi hai đứa. Hai mươi đứa tả bà.', doi('Bữa nay cho tôi tới nhà em An luôn nhé.', 'Đèn hiên. Tôi thấy đèn hiên rồi.', 'Không sao. Tôi biết đường mà. Tôi biết gần hết.')], { ans: maMat(HOA, 'Chấm bài. Ở lớp yên hơn ở nhà. Chấm bài. Ở lớp yên hơn ở nhà.'), len: 1100 }),
      nguoi(HOA, ['Tôi thật đây. Cậu nhìn bóng đi, tôi đứng yên cho nhìn.', 'Nó đi hỏi thăm nhà em An khắp xóm, bằng mặt tôi.', 'Tôi dặn bà ngoại rồi: ai tới mà không biết em An viết bài gì thì đừng mở.', hoi('Bài đầu tiên em viết về ba, cậu còn nhớ câu cuối không?', o('Con chỉ biết ba qua tiếng xe.', 'Đúng rồi. Vậy là hai ta đều thật.', { nho_bai: 1 }), o('Tôi nhớ thầy hỏi mấy điểm.', 'Cũng được. Chuyện đó chỉ có cậu với tôi.'))]),
      ma(VESO, ['float', 'still'], ['money'], ['Mua giùm dì một tờ đi con.', 'Tờ nào cũng trúng hết. Con cầm đi.', 'Cầm đi. Cầm đi con. Cầm đi.'], { ans: maMat(VESO, 'Ế mười tờ. Mười tờ. Mười.'), len: 950 }),
      nguoi(VESO, ['Con nhìn chân dì chi dữ vậy? Dép dì mới mua đó.', 'Có đứa giống dì ngồi đầu kia bến xe hả? Bán đắt không?', 'Dì ra ngồi kế nó. Dì nói: con ơi, con đói thì nói, đừng có giả dì.', 'Nó nhìn dì lâu lắm. Rồi nó đi. Bỏ lại xấp vé trắng trơn.']),
      ma(KHOA, ['noshadow', 'wet'], ['call'], ['Em là Khoa thiệt nha. Khoa chết rồi, nhưng mà thiệt.', 'Dưới này nó đi vắng suốt. Tụi em rảnh, ngồi nhớ tên nhau.', 'Bà Sáu nhớ được bốn người. Em nhớ năm.', 'Anh gọi tên tụi em một lượt ở đó là đủ. Mà phải đủ, không sót ai.'], { ans: khoaMa, len: 1050 }),
      nguoi(G('sinhvien'), ['Em có phát hiện này. Nó không biết cười đúng lúc.', 'Em kể chuyện cười cho đứa ngoài cửa sổ. Nó cười trước khi em kể xong.', hoi('Em kể cho anh nghe thử nha?', o('Kể đi.', 'Có ông tài xế chở ma, tới nơi ma hỏi: bao nhiêu? Ổng nói: năm sao. ...Anh cười đúng lúc. Anh thật.', { cuoi: 1 }), o('Để khi khác.', 'Dạ. Nó thì không bao giờ chịu để khi khác.'))]),
      nguoi(TU, ['Trà của cưng, có đường.', 'Đêm nay có ba đứa giống cưng ghé quán. Chị hỏi câu trà, trật hết.', 'Đứa cuối ngồi khóc. Chị bưng cho nó ly nước lọc.', 'Chị biết nó xấu. Mà nó ngồi ngay chỗ ảnh hay ngồi, chị không đuổi nổi.', 'Cái miếu, cưng. Đếm giùm chị, lần thứ mấy rồi?'], { event: 'loop', len: 1150 }),
    ],
    outro: () => ['Ai cũng có một chuyện nhỏ mà nó không biết. Nhờ vậy bạn còn phân biệt được người thật.', 'Trên bàn quán Chị Tư, ly nước lọc cạn sạch. Dưới đáy ly có bùn.'],
    clues: () => ['Khoa dặn: phải gọi đủ tên mọi người dưới gò trong một lượt, không sót ai.', 'Thứ không tên đang tìm nhà của bé An.', 'Chị Tư và Dì Ba đối xử tử tế với nó, và nó bỏ đi.'],
  }, {
    id: 'c4d4', title: 'Đêm 22: Chạy cho lẹ', env: 'rain', rules: [GIA[4]], intro: [
      'Điều mới viết đè lên điều cũ về cái miếu. Mực nhoè, đọc được cả hai.', 'Bà Hai không trả lời khi bạn thắp nhang. Cửa miếu khép.'],
    jobs: (F) => [
      nguoi(DIEN, ['Tôi xin chuyển đi rồi. Tuần sau tôi về quê với má.', 'Trước khi đi tôi mắc cho xóm Cây Dương một dãy đèn, chạy bình riêng.', 'Cúp điện cả thành phố thì xóm đó vẫn sáng.', 'Lại cái miếu. Giấy của cậu nói sao, dừng hay chạy?'], { event: 'loop', len: 1150 }),
      ma(MIEU, ['noshadow', 'wet'], ['keep', 'call'], ['Nó khoá cửa miếu, nhốt tôi ngoài đường.', 'Tôi hết viết được nữa. Bút tôi nó lấy rồi.', 'Để tôi nói miệng: gọi đủ tên thì người ta đi được.', 'Còn nó, đuổi không đi, giết không chết. Nó có biết mình là gì đâu mà chết.', 'Tên tôi là Hai Sương. Cậu gom luôn tên tôi nghe.'], { len: 1100 }),
      nguoi(G('yta'), ['Bà ngoại bé An mới vô trạm, huyết áp cao. Bé ở nhà một mình với dì hàng xóm.', 'Bà nói có người gõ cửa ba đêm liền, xưng là ba bé.', hoi('Anh chạy ngang coi giùm bé được không?', o('Tôi ghé ngay sau cuốc này.', 'Dạ. Em gọi báo dì hàng xóm trước.', { ghe_an: 1 }), o('Em gọi công an khu vực đi.', 'Em gọi rồi, họ cử người. Mà anh ghé vẫn hơn.', { ghe_an: 2 }))], { fare: 40 }),
      ma(NHI, ['float', 'pale'], ['money'], ['Con canh cửa cho bạn An hai đêm rồi.', 'Con đếm lớn cho nó nghe. Đếm đúng, không sót số chín mươi chín.', 'Nó ghét số đó. Tại số đó chú Thìn tìm ra con.', 'Mà con nhỏ xíu, con canh không nổi nữa đâu chú.']),
      nguoi(MAI, ['Tụi em chia ca canh xóm Cây Dương rồi. Dì Ba, em, anh Lực, chú Tám.', 'Ai lạ tới thì hỏi mật khẩu. Mỗi người một câu.', 'Chú Tám quên mật khẩu của chính chú, bị dì Ba xịt vòi nước mía.', 'Lâu rồi em mới cười vậy đó anh.']),
      ma(T.FINAL, ['noshadow', 'still'], ['keep'], ['Tôi canh ở đầu xóm, từ ba năm nay.', 'Trước giờ nó sợ tiếng xe tôi. Giờ nó bắt chước được luôn tiếng xe.', 'An nghe là chạy ra liền. Con bé chờ tiếng đó cả đời.', 'Cậu nói với An: ba không bao giờ bóp còi trước cửa. Ba tắt máy từ đầu hẻm, sợ con thức.', 'Con bé sẽ hiểu.'], { fare: 0, len: 1150, must: 'Anh Thìn đứng chắn đầu xe. Anh chưa từng làm vậy.' }),
      nguoi(HOA, ['Tôi tới lớp, cửa mở sẵn. Trên bảng có người viết tên An, viết kín bảng.', 'Viết sai chính tả hết. An có g, An có h, An thiếu dấu.', 'Nó đang tập.', hoi('Cậu dặn gì em An không, tôi chuyển?', o('Ba tắt máy từ đầu hẻm.', 'Tôi sẽ nói đúng nguyên câu.', { dan_an: 1 }), o('Đừng tin tiếng xe.', 'Em sẽ hỏi vì sao. Tôi sẽ nói là chú dặn.', { dan_an: 2 }))]),
    ],
    outro: () => ['Cả xóm Cây Dương để đèn. Từ đầu dốc nhìn xuống, giống một dãy bàn thờ, mà cũng giống một cái tết.', 'Hai giờ sáng, bạn nghe tiếng xe của mình chạy ngang. Bạn đang ngồi trên xe, máy tắt.'],
    clues: () => ['Anh Thìn luôn tắt máy từ đầu hẻm vì sợ An thức giấc.', 'Bà Hai Miếu tên thật là Hai Sương.', 'Không đuổi được thứ không tên, vì nó không biết mình là gì.'],
  }, {
    id: 'c4d5', title: 'Đêm 23: Người chạy trước', env: 'fog', intro: [
      'App khoá tài khoản của bạn lúc chiều, lý do: "Phát hiện đăng nhập trùng". Tài khoản còn lại vẫn chạy.',
      'Bảy giờ tối, từng người một nhắn tin riêng cho bạn. Khỏi cần app.'],
    jobs: (F) => [
      nguoi(G('nhau'), ['Mật khẩu của chú là "mười một". Chú viết lên tay rồi, coi nè.', 'Chú tìm được vợ con mấy người nằm lại ở cây số mười ba.', 'Có nhà không dám gọi tên, sợ gọi rồi người ta đi luôn.', 'Chú nói: thì đi cho được, chị ơi. Nói xong chú khóc trước.']),
      ma(G('hatcheo'), ['float', 'pale'], ['call'], ['Đêm qua có người ngồi vô hàng ghế đầu.', 'Mặt anh, giọng anh. Mà không vỗ tay.', 'Em diễn cho nó coi hết vở. Tới đoạn chia tay, nó hỏi: "Sao họ khóc?"', 'Em không biết trả lời sao. Anh biết không?', 'Tên thật em là Lệ. Phạm Mỹ Lệ. Anh gom giùm em.'], { len: 1100 }),
      nguoi(G('baove'), ['Tôi đậu xe hàng chắn ngang đầu xóm rồi. Muốn vô phải đi bộ.', 'Có chiếc xe y chiếc này tới hồi mười giờ. Người lái y cậu.', 'Tôi hỏi: "Tôi cất cuộn băng ở đâu?" Nó nói trong tủ.', 'Hầm đá, đồ ngu.', 'Nó quay lại kìa. Đừng cho nó qua!'], { event: 'tail', len: 1200 }),
      ma(G('sinhvien'), ['noshadow', 'still'], ['keep', 'call'], ['Tối nay em không giả ai hết. Em mệt.', 'Mặt này em mượn, mà em không biết trả sao cho đúng.', 'Ai cũng có một câu riêng với anh. Em hỏi câu nào cũng trật.', hoi('Anh cho em một câu riêng đi?', o('Được. Tên thật của tôi là...', 'Không phải câu đó. Mà em lấy luôn nha.', null, 'fake'), o('Lần đầu gặp, em đứng ở quán net.', 'Đó là em hả? Hồi đó em chưa biết đó là em.', { cau_rieng: 1 }))], { len: 1150 }),
      nguoi(CHAU, ['Nội dọn cơm có thêm một cái chén, chú.', 'Nội kêu: "Đức ơi, về ăn cơm". Kêu ba lần.', 'Lần thứ ba cái ghế nó nhích một cái.', 'Con không sợ. Ba con mà.', 'Ăn xong nội nói ba đi rồi. Nội nói lần này đi là đi ngủ.'], { looks: ['pale'], ans: Object.assign({}, CHAU.human, { late: 'Con đứng coi trăng. Nội nói bữa nay mặt con giống ba, trắng bóc.' }) }),
      ma(DOI, ['noshadow', 'wet'], ['money'], ['Đức lên đò rồi. Người đầu tiên đó.', 'Ổng ngồi giữa, nặng muốn chìm, mà cười.', 'Còn sáu chỗ. Cậu đưa tên lẹ đi, nước đang rút.', 'Tôi tên Năm. Người chèo cũng phải có tên mới về được bờ.']),
      nguoi(BAY, ['Mai là rằm. Cửa chùa mở suốt đêm.', 'Tôi quét sân rồi, quét luôn phần đường trước cổng.', hoi('Nếu nó tới xin vô, cậu tính sao?', o('Cho nó vô.', 'Tôi cũng nghĩ vậy. Quét sân cho ai thì cũng là quét.', { cho_vo: 1 }), o('Chặn nó lại.', 'Chặn được một đêm. Rồi đêm mai?', { cho_vo: 0 }))]),
    ],
    outro: () => ['Anh Đức là người đầu tiên rời cây số 13. Chỉ cần một bữa cơm và ba lần gọi tên.', 'Bốn giờ sáng, thầy Hoà gọi. An không có trong phòng. Đèn hiên vẫn sáng.'],
    clues: (F) => ['Anh Đức đã đi được, nhờ người nhà gọi tên về ăn cơm.', 'Cô Năm chèo đò còn sáu chỗ.'].concat(F.cau_rieng ? ['Thứ không tên lần đầu nghe có người nhớ chuyện riêng của nó.'] : []),
  }, {
    id: 'c4d6', title: 'Đêm 24: Tắt máy từ đầu hẻm', env: 'rain', drop: GIA, intro: [
      'Bạn lấy bút của An, gạch từng điều giả trên tờ nội quy. Lần này mực đen không thấm lên nữa.',
      'Cả nhóm chia nhau đi tìm. Phần bạn là con đường ra cây số 13.'],
    jobs: (F) => [
      nguoi(HOA, ['Em An để lại tờ giấy: "Con nghe tiếng xe ba. Con ra đầu hẻm coi thử".', 'Tôi có nói câu cậu dặn. Em gật đầu. Em nói em biết.', 'Biết mà vẫn đi. Mười tuổi, thương ba, thì ai mà cản.', 'Chạy nhanh lên cậu. Tôi không dặn từ từ nữa.'], { must: 'Thầy Hoà nhảy lên xe, một chân còn mang dép trong nhà.' }),
      ma(AN, ['noshadow', 'still'], ['call', 'keep'], ['Chú ơi, con An nè. Chú chở con về đi.', 'Con viết văn được mười điểm đó. Ba thích nghe con kể.', doi('Mà con không về nhà. Chú chở con tới chỗ ba nha.', 'Dạ. Ba ở dưới cống. Ba chờ hai chú cháu mình.', 'Sao chú không tin con? Con giống lắm mà.'), 'Con giống lắm mà. Con giống lắm mà.'], { ans: { name: 'An. Có g không chú? An có g không?', dest: 'Tới chỗ ba con.', late: 'Con ra đón ba. Ba bóp còi trước cửa.' }, len: 1150 }),
      nguoi(VESO, ['Dì mới thấy con bé! Nó đi bộ, cầm cái đèn pin, đi hướng miếu.', 'Đi một mình mà nó nói chuyện với ai á. Nó đếm chung với ai.', 'Đếm tới chín mươi chín, đủ hết, không sót số nào.', 'Là con nhỏ kia dắt đường. Con nhỏ tốt đó.', 'Trời đất, lại cái miếu. Dừng, con ơi, dừng!'], { event: 'loop', len: 1150 }),
      ma(NHI, ['float', 'pale'], ['money'], ['Con giữ tay bạn An rồi, mà tay con lạnh, bạn run quá.', 'Con dắt bạn vô miếu. Bà Hai đập cửa, cửa mở ra được rồi.', 'Bạn hỏi con có buồn không. Con nói hết trốn rồi thì hết buồn.', 'Chú tới đón bạn đi. Con đứng đây đếm cho chú dễ tìm.']),
      nguoi(AN, ['Con biết không phải ba. Ba tắt máy từ đầu hẻm lận.', 'Mà con muốn hỏi nó, sao nó cứ giả làm ba con.', 'Nó nói: "Tại có người chờ".', hoi('Chú ơi, vậy nó không có ai chờ hết hả?', o('Không có ai hết.', 'Vậy tội nó ghê. Con chờ ba, ít ra con còn biết ba tên gì.', { an_thuong: 1 }), o('Nó làm hại nhiều người lắm con.', 'Dạ con biết. Con vẫn thấy tội. Hai cái được không chú?', { an_thuong: 2 })), 'Tới đầu hẻm rồi. Chú tắt máy đi chú, giống ba.'], { len: 1200, must: 'Một bé gái cầm đèn pin ngồi trước miếu. Dưới chân có bóng, nhỏ và rõ.' }),
      nguoi(TU, ['Con bé ngủ rồi. Chị ngồi canh tới khi nó thở đều.', 'Nó nắm tay chị, hỏi chị có phải cô bán trà của ba không.', 'Chị nói phải. Ba năm nay chưa ai gọi chị vậy.', hoi('Mai mình đưa ảnh về, phải không cưng?', o('Mai mình đưa hết mọi người về.', 'Ừ. Chị nấu nồi chè lớn.', { ve_het: 1 }), o('Chị đi với em không?', 'Chị ở nhà để đèn. Phải có người để đèn chớ.', { ve_het: 1 }))]),
      ma(T.FINAL, ['noshadow', 'still'], ['call', 'keep'], ['Tôi đứng ngoài hẻm, nghe cậu tắt máy.', 'Ba năm rồi tôi mới nghe lại cái im lặng đó.', 'Con bé lớn quá. Nó cao bằng cái yên xe rồi.', 'Giờ tôi về được rồi cậu. Tôi không cần canh nữa, xóm này đủ người canh.', 'Mà tôi không đi một mình. Dưới kia còn mấy người khách của tôi.'], { fare: 0, len: 1200, must: 'Anh Thìn cởi nón bảo hiểm, ôm trước bụng. Anh đang cười.' }),
    ],
    outro: () => ['An về tới nhà. Nội quy còn lại những điều thật. Bạn chép lại một bản sạch, để vào cốp xe.', 'Cuốc tồn đọng: 7. Bảy cái tên, một chuyến cuối.', 'Hết chương 4.'],
    clues: () => ['An an toàn. Bé Nhi đã dắt An vào miếu.', 'Thứ không tên giả làm người khác vì nó thấy họ có người chờ.', 'Anh Thìn đã sẵn sàng về, cùng những người khách của anh.'],
  });
  Object.assign(root.NV, { AN, CHAU });
  if (node) module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
