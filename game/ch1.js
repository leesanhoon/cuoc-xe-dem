// Chương 1: Ca mới. Đêm 1-3.
(function (root) {
  const node = typeof module !== 'undefined', T = node ? require('./story.js') : root.STORY, N = root.NIGHTS = root.NIGHTS || [];
  const G = (id) => T.GUESTS.find((g) => g.id === id);
  // Giá cuốc tính từ tên khách, người hay ma đều như nhau: giá không được lộ ai là ma. Ma không trả tiền thật (sim.js).
  const gia = (g) => 20 + [...g.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 6 * 5;
  const nguoi = (g, talk, o) => Object.assign({ g, ghost: false, looks: [], ans: g.human, rule: [], fare: gia(g), len: 900, talk }, o);
  const ma = (g, looks, rule, talk, o) => Object.assign({ g, ghost: true, looks, ans: g.ghost, rule, fare: gia(g), len: 900, talk }, o);

  const TU = { id: 'chitu', model: 'casual', name: 'Chị Tư', look: 'Áo thun xanh lá, quần sẫm', from: 'Quán nước Chị Tư', to: 'Chợ đầu mối', shirt: '#4d7a52', bottom: '#2b2a2a',
    human: { name: 'Tư. Quán nước đầu bãi xe đó, cưng ghé hoài mà.', dest: 'Chợ đầu mối. Chị lấy đá với chanh.', late: 'Bán nước đêm thì phải đi chợ đêm chớ.' } };
  const HOA = { id: 'thayhoa', model: 'tee', name: 'Thầy Hoà', look: 'Áo khoác xám, áo trong nâu', from: 'Trường Bến Đá', to: 'Xóm Cây Dương', shirt: '#7d7f86', bottom: '#30343c',
    human: { name: 'Hoà. Tôi dạy văn ở trường này.', dest: 'Xóm Cây Dương, căn có đèn hiên.', late: 'Chấm bài. Ở lớp yên hơn ở nhà.' } };
  const NHI = { id: 'benhi', model: 'dress', scale: 0.74, name: 'Nhi', look: 'Váy trắng, đi một mình', from: 'Cổng công viên Cũ', to: 'Nhà của Nhi', shirt: '#dfe3e6', bottom: '#dfe3e6',
    ghost: { name: 'Nhi. Mẹ dặn không nói họ cho người lạ.', dest: 'Nhà có cây khế. Người ta đốn cây khế rồi.', late: 'Con chơi trốn tìm. Chưa ai tìm ra con hết.' } };

  N.push({
    id: 'c1d1', title: 'Đêm 1: Xe cũ', intro: [
      'Bạn mua lại chiếc xe tay ga ở một tiệm cầm đồ, giá rẻ tới mức phải hỏi lại hai lần. Chủ tiệm chỉ nói chủ cũ không tới chuộc.',
      'Trong cốp xe có một tờ giấy ép nhựa: "Nội quy tài xế đêm". Bốn điều, viết tay, nét chữ rất ngay.'],
    jobs: () => [
      nguoi(TU, ['Xe này... cưng mua ở đâu vậy?',
        { ask: 'Chị nhìn quen lắm. Có phải xe của tiệm cầm đồ ngã ba không?', opts: [
          { text: 'Đúng rồi, em mới mua.', reply: 'Ừ. Thôi, xe chạy êm là được.', set: { noithat_tu: 1 } },
          { text: 'Dạ không, xe của anh em.', reply: 'Vậy hả. Vậy chắc chị nhìn lầm.', set: { giau_tu: 1 } }], quiet: 'Không muốn nói thì thôi, chị hỏi vậy à.' },
        'Hồi trước có một anh hay ghé quán chị, uống trà đá không đường.', 'Ảnh chạy đêm. Chạy giỏi lắm, chưa té lần nào.',
        'Mà thôi. Chạy đêm nhớ ăn uống đàng hoàng nha cưng.', 'Có tờ nội quy trong cốp thì đừng có vứt.'], { must: 'Cuốc đầu tiên trong ca, bạn không nỡ bỏ.' }),
      nguoi(G('sinhvien'), ['Anh chạy app này lâu chưa?', 'Em đi hoài mà chưa gặp anh lần nào.', 'Tụi bạn em đồn app này đêm khuya hay nhảy cuốc lạ.',
        'Kiểu khách đặt xong, tài xế tới thì chỗ đó là đất trống.', { ask: 'Anh có tin mấy chuyện đó không?', opts: [
          { text: 'Không, đồn nhảm.', reply: 'Em cũng nghĩ vậy. Mà tối em vẫn đi đường lớn.' }, { text: 'Có kiêng có lành.', reply: 'Ông nội em cũng nói y chang.' }] },
        'Tới dốc rồi. Cho em xuống trước cổng nha.']),
      nguoi(HOA, ['Cậu cứ chạy từ từ, tôi không vội.', 'Tôi chấm bài văn tả người thân. Ba mươi hai đứa, hai mươi đứa tả bà.',
        'Có một em tả ba nó chạy xe ôm đêm.', 'Em viết: "Ba con về nhà lúc con đã ngủ, nên con chỉ biết ba qua tiếng xe."', 'Tôi không biết cho mấy điểm.',
        { ask: 'Theo cậu thì mấy điểm?', opts: [{ text: 'Mười.', reply: 'Tôi cũng định vậy.', set: { diem: 10 } }, { text: 'Thầy hỏi khó quá.', reply: 'Ừ. Làm thầy lâu năm vẫn thấy khó.' }] }], { looks: ['pale'], ans: Object.assign({}, HOA.human, { late: 'Chấm bài từ chiều, chưa ăn gì. Mặt mũi chắc xanh lè.' }) }),
      ma(NHI, ['noshadow', 'still'], ['call'], ['Chú chạy xe của chú kia hả?', 'Chú kia hay cho con ngồi nhờ. Chú kia không quay lại nhìn con bao giờ.', 'Chú đếm tới một trăm đi.', 'Chín mươi tám... chín mươi chín...'], { len: 1000 }),
      nguoi(G('yta'), ['Anh ơi, chạy ngang công viên Cũ thì đừng dừng nha.', 'Trạm em có sổ trực, ghi từ mười mấy năm trước.',
        'Có một trang ghi một bé gái, bảy tuổi, đưa vô lúc gần sáng.', 'Người đưa bé vô là một anh xe ôm. Ảnh ngồi ngoài hành lang tới trưa.', 'Em đọc mà nhớ hoài.', 'Thôi, tới hẻm rồi. Anh về cẩn thận.'], { fare: 40 }),
    ],
    outro: (F) => ['Bạn về tới phòng trọ lúc gần bốn giờ sáng. Đồng hồ công tơ mét chạy dư ra mười ba cây số so với những cuốc bạn nhớ.',
      F.cho_benhi ? 'Yên sau có dấu tay nhỏ in trên bụi. Lau hoài không sạch.' : 'Trong gương chiếu hậu có dấu tay nhỏ, in từ phía bên trong mặt kính.'],
    clues: (F) => ['Chủ cũ của xe chạy đêm rất giỏi, hay uống trà đá ở quán Chị Tư.', 'Nhiều năm trước, một anh xe ôm đưa một bé gái bảy tuổi vào trạm y tế Bến Đá.'],
  }, {
    id: 'c1d2', title: 'Đêm 2: Trà đá không đường', intro: [
      'Chiều nay quán Chị Tư để sẵn một ly trà đá không đường ở cái bàn trong góc. Không ai ngồi đó.',
      'Trên app có thông báo: "Tài khoản của bạn đã hoạt động 9 năm. Cảm ơn bạn." Bạn mới đăng ký hôm qua.'],
    jobs: (F) => [
      nguoi(G('baove'), ['Kho lạnh tối nay lại nhảy điện.', 'Tôi trực một mình, mà camera số bốn cứ thấy có người đi.', 'Người đó đội nón bảo hiểm. Trong kho lạnh, ai mà đội nón bảo hiểm.',
        { ask: 'Cậu có hay giao hàng qua kho tôi không?', opts: [{ text: 'Chưa bao giờ.', reply: 'Vậy lạ. Chiếc xe trên camera giống xe cậu lắm.', set: { camera: 1 } }, { text: 'Anh coi camera từ hồi nào?', reply: 'Tối nay. Mà góc màn hình ghi năm khác. Chắc máy hư.', set: { camera: 2 } }] }, 'Thôi kệ. Miễn hàng không mất.']),
      ma(G('baba'), ['float', 'pale'], ['money'], ['Con chạy êm ghê, y như thằng Thìn.', 'Thằng Thìn chở bà hoài, có lấy tiền đâu.', 'Nó nói bà để dành mua trầu.', 'Bữa đó mưa, nó hứa quay lại đón bà.', 'Bà đợi ở đầu cầu. Đợi riết quen.', 'Con gặp nó thì nói bà không giận.']),
      nguoi(TU, [F.giau_tu ? 'Hôm qua cưng nói xe của anh cưng. Chị biết không phải.' : 'Xe chạy sao rồi, có hư gì không?', 'Ảnh tên Thìn. Người uống trà đá không đường đó.', 'Ba năm trước, một đêm mưa, ảnh nhận một cuốc rồi không về.', 'Công an kiếm được chiếc xe, dựng ngay ngắn bên đường. Người thì không thấy.',
        { ask: 'Cưng có định bán lại chiếc xe không?', opts: [{ text: 'Em giữ.', reply: 'Ừ. Chị cũng mong vậy.', set: { giuxe: 1 } }, { text: 'Chắc em bán.', reply: 'Ảnh cũng từng nói bán. Nói hoài mà có bán đâu.' }] }, 'Mai ghé quán, chị kể tiếp.'], { must: 'Chị Tư đứng vẫy từ xa. Bạn không bỏ đi được.' }),
      nguoi(G('nhau'), ['Cháu! Chạy thẳng! Mà khoan, thẳng là hướng nào?', 'Chú làm nhân sự hai mươi năm. Chưa cho ai nghỉ mà ngủ ngon được đêm đó.', 'Hôm nay chú ký mười một tờ.', { ask: 'Cháu nói thử coi, chú có phải người xấu không?', opts: [{ text: 'Chú làm việc của chú thôi.', reply: 'Ai cũng nói vậy. Nghe hoài không thấy nhẹ hơn.' }, { text: 'Chú gọi cho họ một tiếng đi.', reply: 'Gọi... Ừ. Mai chú gọi.', set: { tam_goi: 1 } }] }, 'Tới chưa? Cổng vàng đó. Không, cổng xanh.'], { looks: ['wet'], ans: Object.assign({}, G('nhau').human, { late: 'Tiệc công ty. Có đứa tạt nguyên ly bia vô chú. Chắc nó nằm trong mười một đứa.' }) }),
      ma(G('hatcheo'), ['noshadow', 'wet'], ['call', 'keep'], ['Anh Thìn hứa coi em diễn đêm cuối.', 'Em chừa ghế hàng đầu cho ảnh.', 'Đèn tắt rồi mà cái ghế vẫn trống.', 'Anh có nghe tiếng vỗ tay không?', 'Nhỏ thôi. Có một người vỗ.'], { len: 1050 }),
    ],
    outro: (F) => ['Người tài xế cũ tên Thìn. Bạn viết cái tên lên mặt sau tờ nội quy.', 'Sáng ra, dưới chữ của bạn có thêm một dòng, nét rất ngay: "Đừng viết tên tôi ban đêm."'],
    clues: () => ['Chủ cũ của xe tên Thìn, mất tích ba năm trước trong một đêm mưa.', 'Anh Thìn hứa quay lại đón Bà Sáu ở đầu cầu Ván.', 'Anh Thìn hứa đi coi Mỹ Lệ diễn đêm cuối.'],
  }, {
    id: 'c1d3', title: 'Đêm 3: Khách quen', env: 'fog', rules: ['Đừng gọi tên người đã khuất khi xe đang chạy.'], intro: [
      'Tờ nội quy có thêm điều thứ năm. Mực còn mới.', 'Chị Tư đóng quán sớm. Trên cửa dán tờ giấy: "Về quê ba bữa".'],
    jobs: (F) => [
      nguoi(HOA, [F.diem === 10 ? 'Tôi cho em đó mười điểm, như cậu nói.' : 'Bài văn hôm trước, rốt cuộc tôi cho mười.', 'Em đó tên An. Ba em mất tích, em ở với bà ngoại.', 'Bài mới em viết: "Dạo này đêm con lại nghe tiếng xe của ba."',
        { ask: 'Cậu có hay chạy ngang xóm Cây Dương không?', opts: [{ text: 'Có, đêm nào cũng chạy.', reply: 'Vậy chắc là tiếng xe cậu. Tôi không biết có nên nói với em không.', set: { an_nghe: 1 } }, { text: 'Chỉ khi chở thầy.', reply: 'Lạ thật. Em nói đêm nào cũng nghe.', set: { an_nghe: 2 } }] }, 'Cậu đi đường cẩn thận.']),
      ma(G('cauca'), ['float', 'wet'], ['keep'], ['Chú biết cây số mười ba không?', 'Dưới đó có cái cống. Nước chảy ngược.', 'Bữa đó tôi thấy đèn xe rớt xuống. Một chiếc thôi.', 'Mà trên đường có tới hai chiếc.', { ask: 'Người rớt xuống đó tên gì, chú biết không?', opts: [{ text: 'Anh ấy tên Thìn.', reply: 'Thìn... Cảm ơn chú. Giờ tôi kêu được rồi.', bad: 'name' }, { text: 'Tôi không nói tên ban đêm.', reply: 'Chú học nội quy kỹ ha.' }], quiet: 'Không nói hả. Khôn đó.' }, 'Chiếc kia chạy luôn.'], { len: 1050 }),
      nguoi(G('yta'), ['Em tra lại sổ trực rồi. Anh xe ôm đưa bé gái vô, ký tên Thìn.', 'Bé tên Nhi. Không qua khỏi.', 'Từ đó tháng nào ảnh cũng ghé trạm, để lại một bịch kẹo.', { ask: 'Anh hỏi chuyện này chi vậy?', opts: [{ text: 'Tôi đang chạy xe của anh ấy.', reply: 'Vậy... anh ghé trạm lấy bịch kẹo cuối đi. Em còn giữ.', set: { keo: 1 } }, { text: 'Tò mò thôi.', reply: 'Tò mò ban đêm không tốt đâu anh.' }] }, 'Tới rồi. Cảm ơn anh.'], { looks: ['still'], ans: Object.assign({}, G('yta').human, { late: 'Hai ca liền. Nãy em đứng mà ngủ, anh bấm còi mới giật mình.' }), fare: 40 }),
      nguoi(G('sinhvien'), ['Anh ơi, em thấy ảnh anh trên app.', 'Mà không phải mặt anh.', 'Người trong ảnh lớn tuổi hơn, cười hiền lắm.', 'Em chụp màn hình lại rồi mà mở ra chỉ thấy đen thui.', 'Anh coi lại tài khoản đi nha.']),
      ma(NHI, ['noshadow', 'pale'], ['call', 'money'], [F.keo ? 'Chú có mùi kẹo dâu.' : 'Chú không có kẹo hả?', 'Chú Thìn chạy nhanh lắm, bữa chở con.', 'Con đâu có đau. Con chỉ buồn ngủ.', 'Chú nói với chú Thìn là con tìm ra chỗ trốn rồi.', 'Chỗ này nè. Sau lưng chú.'], { len: 1050 }),
    ],
    outro: (F) => ['Có hai chiếc xe ở cây số 13 đêm đó. Một chiếc rớt xuống. Một chiếc chạy luôn.', F.keo ? 'Bạn ghé trạm y tế. Bịch kẹo dâu đã ba năm, vậy mà còn mềm.' : 'Trên yên sau có một vỏ kẹo dâu. Bạn không ăn kẹo.'],
    clues: (F) => ['Đêm anh Thìn mất tích có hai chiếc xe ở cây số 13. Chiếc thứ hai bỏ chạy.', 'Anh Thìn có con tên An, học lớp thầy Hoà.'].concat(F.camera ? ['Camera kho lạnh số 4 quay được chiếc xe này, ngày ghi sai năm.'] : []),
  });

  // Đêm 4-6: 7 cuốc mỗi đêm
  const VESO = { id: 'diba', model: 'casual', name: 'Dì Ba Vé Số', look: 'Áo thun tím, quần sẫm', from: 'Bến xe Cây Me', to: 'Hẻm Lò Bún', shirt: '#6b4d78', bottom: '#2a2730',
    human: { name: 'Dì Ba. Bán vé số, ai cũng kêu vậy.', dest: 'Hẻm Lò Bún, chỗ có mùi bún chua đó.', late: 'Ế mười tờ. Dì ráng ngồi thêm, ai dè khuya.' } };
  const KHOA = { id: 'khoa', model: 'long', name: 'Khoa', look: 'Áo vàng, quần sẫm', from: 'Kho hàng Ngã Năm', to: 'Trọ Dốc Đá', shirt: '#c79a2e', bottom: '#23262d',
    human: { name: 'Khoa, dân giao hàng. Đồng nghiệp nha.', dest: 'Trọ Dốc Đá, dãy B.', late: 'Xe em bể bánh, gửi lại kho rồi.' } };
  const BAY = { id: 'ongbay', model: 'tee', name: 'Ông Bảy', look: 'Tóc bạc, áo khoác xám lam', from: 'Nhà máy nước', to: 'Chùa An Lạc', shirt: '#8793a0', bottom: '#5c6670', hair: '#d2d0ca',
    human: { name: 'Bảy. Tôi quét sân chùa An Lạc.', dest: 'Về chùa. Cậu chạy ngang hoài chớ gì.', late: 'Đi tụng cho một nhà mới có tang.' } };
  const DAU = { id: 'codau', model: 'dress', name: 'Ngọc Diệp', look: 'Váy cưới trắng, ngắn', from: 'Nhà hàng tiệc cưới Song Hỷ', to: 'Nhà trai', shirt: '#ece6dc', bottom: '#ece6dc',
    ghost: { name: 'Diệp. Trên thiệp in tên em màu vàng.', dest: 'Nhà trai. Đi hoài mà chưa tới.', late: 'Xe hoa bỏ quên em rồi.' } };
  const TAI = { id: 'xetai', model: 'tee', name: 'Anh Đức', look: 'Áo khoác đỏ sẫm, quần đen', from: 'Trạm cân Cũ', to: 'Cây số 13', shirt: '#7c3a32', bottom: '#2f3238',
    ghost: { name: 'Đức. Tên còn sơn trên cửa xe tải, dưới lớp sét.', dest: 'Cây số 13. Xe tôi còn nằm dưới đó.', late: 'Tôi chợp mắt có một chút thôi.' } };

  N.push({
    id: 'c1d4', title: 'Đêm 4: Chiếc xe thứ hai', intro: [
      'Bạn hỏi tiệm cầm đồ ai đã đem xe tới. Chủ tiệm lật sổ. Trang đó bị xé, chỉ còn lại cuống giấy.',
      'Chiều, app hiện một đánh giá mới: năm sao, "Anh Thìn chạy êm lắm". Người viết không có tên.'],
    jobs: (F) => [
      nguoi(VESO, ['Mua giùm dì một tờ đi con.', 'Hồi trước có thằng xe ôm mua của dì hoài. Mua mà không bao giờ dò.', 'Nó nói để dành cho con gái dò, con nít hên hơn.', { ask: 'Con mua không?', opts: [{ text: 'Con lấy một tờ.', reply: 'Số đuôi mười ba nha. Còn đúng tờ đó.', set: { veso: 1 } }, { text: 'Bữa khác nha dì.', reply: 'Ừ, bữa khác. Dì ngồi chỗ cũ.' }] }, 'Tờ cuối cùng nó mua, dì nghe nói trúng. Mà có ai tới lãnh đâu.']),
      nguoi(KHOA, ['Anh chạy chiếc này hả? Xe này nổi tiếng trong nhóm tài xế.', 'Tụi nó nói ai chạy xe này app cũng nhảy cuốc nhiều gấp đôi.', 'Mà không ai giữ quá một tháng.', { ask: 'Anh giữ bao lâu rồi?', opts: [{ text: 'Mới bốn đêm.', reply: 'Vậy còn sớm. Có gì nhắn em nha, em nói thiệt.', set: { khoa_ban: 1 } }, { text: 'Đủ lâu để quen.', reply: 'Ông trước cũng nói câu đó.' }] }, 'Tới dãy B rồi anh.']),
      ma(DAU, ['float', 'still'], ['keep'], ['Anh chạy chậm thôi, kẻo bay khăn voan.', 'Hôm đó cũng có một anh xe ôm chở em đuổi theo xe hoa.', 'Ảnh nói: cô ngồi vững, tôi không để cô trễ.', 'Đâu phải lỗi của ảnh.', 'Đèn pha chói quá. Rồi em không thấy gì nữa.']),
      nguoi(HOA, ['Em An hôm nay nghỉ học.', 'Bà ngoại em nói em sốt, nằm mơ cứ kêu "ba tắt máy đi, vô nhà đi".', { ask: 'Cậu có biết gì về ba em không?', opts: [{ text: 'Tôi đang chạy xe của anh ấy.', reply: 'Vậy ra là thật. Tôi sẽ không nói với em, tới khi cậu cho phép.', set: { hoa_biet: 1 } }, { text: 'Tôi không biết.', reply: 'Vậy mà tôi cứ nghĩ cậu biết. Xin lỗi.', set: { giau_hoa: 1 } }] }, 'Em chỉ cần biết ba không bỏ em. Vậy thôi.']),
      ma(TAI, ['noshadow', 'wet'], ['call', 'money'], ['Đêm đó tôi chở gạch, chạy suốt từ sáng.', 'Tới cua cây số 13 thì thấy có hai chiếc xe máy.', 'Chiếc sau ép chiếc trước. Ép ra giữa đường tôi.', 'Tôi bẻ lái. Bẻ lái thì xuống cống.', 'Không ai hỏi tôi hết. Họ ghi là tôi ngủ gục.'], { len: 1050 }),
      nguoi(G('baove'), [F.camera ? 'Tôi in tấm hình từ camera ra rồi. Cậu coi đi.' : 'Tối nay camera số bốn lại quay được cái nón bảo hiểm đó.', 'Có hai chiếc xe đi ngang cổng kho, cách nhau mười giây.', 'Chiếc sau không bật đèn.', 'Biển số mờ, chỉ thấy hai số cuối: bảy, một.']),
      nguoi(BAY, ['Cậu qua cổng chùa mấy lần rồi, lần nào cũng chạy nhanh.', 'Nhanh là đúng. Đừng dừng lại coi ai xuống xe.', 'Cổng này có người đi vô được, có người không.', { ask: 'Cậu có muốn hỏi gì không?', opts: [{ text: 'Người chủ cũ có vô được không?', reply: 'Chưa. Đêm nào cậu ta cũng tới sát cổng rồi quay đầu.', set: { bay_hoi: 1 } }, { text: 'Dạ không.', reply: 'Vậy cũng tốt. Biết ít thì ngủ được.' }] }, 'Tới rồi. Tôi đi bộ qua sân.']),
    ],
    outro: (F) => ['Không phải tai nạn. Có người đã ép xe anh Thìn ở khúc cua đó.', F.veso ? 'Bạn dò tờ vé số. Không trúng. Mặt sau có chữ con nít viết bút chì: "của ba".' : 'Trong cốp xe có một tờ vé số ba năm trước. Bạn không nhớ đã thấy nó.'],
    clues: () => ['Chiếc xe thứ hai ép anh Thìn ở cua cây số 13. Biển số đuôi 71, không bật đèn.', 'Anh Đức lái xe tải bẻ lái để tránh, rồi lao xuống cống.', 'Đêm nào anh Thìn cũng tới sát cổng chùa An Lạc rồi quay đầu.'],
  }, {
    id: 'c1d5', title: 'Đêm 5: Đuôi bảy mốt', env: 'rain', rules: ['Xe chạy sau mà không bật đèn: đừng nhường đường.'], intro: [
      'Điều thứ sáu hiện ra lúc bạn đang ăn cơm chiều. Lần này nét chữ run.', 'Khoa nhắn vào nhóm tài xế: "Ai biết xe đuôi 71 không?" Tin nhắn bị xoá sau một phút.'],
    jobs: (F) => [
      nguoi(KHOA, [F.khoa_ban ? 'Em hỏi giùm anh vụ biển số rồi đó.' : 'Em nghe anh đang hỏi biển số bảy mốt.', 'Có người gọi cho em, không nói gì, chỉ nghe tiếng máy xe.', 'Trưởng nhóm tài xế kêu em đừng hỏi nữa.', { ask: 'Anh có muốn em hỏi tiếp không?', opts: [{ text: 'Thôi, nguy hiểm.', reply: 'Dạ. Mà em ghi lại hết rồi, để trong hộc bàn.', set: { khoa_an: 1 } }, { text: 'Hỏi tiếp giúp tôi.', reply: 'Được. Mai em gặp trưởng nhóm.', set: { khoa_hoi: 1 } }] }, 'Anh chạy cẩn thận nha.']),
      nguoi(G('nhau'), [F.tam_goi ? 'Chú gọi rồi. Mười một người, chín người bắt máy.' : 'Chú chưa gọi cho ai hết. Tối nào cũng nghĩ là mai gọi.', 'Hồi xưa chú làm nhân sự cho một hãng xe ôm.', 'Có một hồ sơ chú nhớ hoài. Tài xế Thìn, chưa có một lời phàn nàn.', 'Anh ta tới gặp chú, nói có người trong hãng ăn chặn tiền bảo hiểm của anh em.', 'Chú nói: để tôi xem lại. Tuần sau thì anh ta mất tích.', { ask: 'Chú có lỗi không?', opts: [{ text: 'Có, một phần.', reply: 'Ừ. Cảm ơn cháu đã nói thẳng.', set: { tam_loi: 1 } }, { text: 'Chú đâu có biết trước.', reply: 'Chú biết chứ. Chú chỉ không muốn biết.' }] }]),
      ma(G('baba'), ['float', 'wet'], ['keep'], ['Bà kể con nghe chuyện này, đừng nói lại với nó.', 'Đêm đó thằng Thìn có quay lại đón bà thiệt.', 'Bà thấy đèn xe nó từ xa, bà mừng.', 'Rồi có chiếc xe nữa chạy sát sau lưng nó, tối thui.', 'Bà kêu lớn lắm. Mưa lớn hơn.']),
      nguoi(G('yta'), ['Hôm nay có người tới trạm hỏi mượn sổ trực cũ.', 'Đàn ông, đeo khẩu trang, nói là làm bảo hiểm.', { ask: 'Em có nên đưa không?', opts: [{ text: 'Đừng đưa. Giấu đi.', reply: 'Em cũng nghĩ vậy. Em đem về nhà rồi.', set: { giu_so: 1 } }, { text: 'Chụp lại rồi hẵng đưa.', reply: 'Hay đó. Để em chụp hết từng trang.', set: { giu_so: 2 } }] }, 'Ra tới cửa, ông đó hỏi em có biết chiếc xe của anh không.'], { fare: 40 }),
      ma(G('sinhvien'), ['noshadow', 'pale'], ['call', 'keep'], ['Anh nhận ra em không? Em không phải Bảo đâu.', 'Bảo đang ngủ ở ký túc xá. Em mượn mặt nó một chút.', 'Có người trả tiền cho em để anh nhìn lại phía sau.', 'Trả bằng gì hả? Bằng một cái tên.', 'Tên của anh đó.'], { len: 1050 }),
      nguoi(VESO, ['Con ơi, dì thấy chiếc xe đuôi bảy mốt rồi.', 'Nó đậu ở bến xe Cây Me, mỗi tối thứ tư.', 'Người lái mua của dì một tờ, trả tờ năm trăm, không lấy tiền thối.', 'Tay ông đó có vết phỏng, hình như cái pô xe.', 'Con ơi, sau lưng mình có xe. Sao nó không bật đèn?'], { event: 'tail', len: 1100 }),
      nguoi(BAY, ['Đêm nay tôi thắp thêm một cây nhang cho cậu.', 'Có người đứng ngoài cổng từ chập tối. Đội nón bảo hiểm, áo khoác nâu.', 'Tôi mời vô uống trà. Cậu ta lắc đầu, chỉ xuống đường.', { ask: 'Cậu có muốn nhắn gì cho cậu ta không?', opts: [{ text: 'Nói tôi sẽ đưa anh về.', reply: 'Hứa với người sống còn khó, hứa với người chết phải giữ. Tôi sẽ nhắn.', set: { hua: 1 } }, { text: 'Hỏi anh ấy cần gì.', reply: 'Tôi hỏi rồi. Cậu ta nói: đừng để con tôi chờ.', set: { hoi_thin: 1 } }] }]),
    ],
    outro: (F) => ['Anh Thìn biết ai ăn chặn tiền của anh em tài xế. Vì vậy mới có chiếc xe thứ hai.', F.khoa_hoi ? 'Gần sáng, Khoa gửi một tin nhắn thoại dài bốn giây. Chỉ có tiếng máy xe.' : 'Gần sáng, có chiếc xe không bật đèn chạy ngang phòng trọ. Chạy rất chậm.'],
    clues: () => ['Anh Thìn từng tố cáo người trong hãng ăn chặn tiền bảo hiểm của tài xế. Chú Tám nhận đơn rồi để đó.', 'Xe đuôi 71 đậu ở bến xe Cây Me tối thứ tư. Người lái có vết phỏng ở tay.', 'Có người đang tìm sổ trực cũ của trạm y tế.'],
  }, {
    id: 'c1d6', title: 'Đêm 6: Cuốc số không', intro: [
      'Chị Tư về. Quán mở cửa, ly trà đá không đường lại nằm trên bàn trong góc.', 'App chỉ báo trước một cuốc cho đêm nay, lúc ba giờ sáng. Điểm đón: cây số 13. Tên khách để trống.'],
    jobs: (F) => [
      nguoi(TU, ['Chị về quê thăm má anh Thìn. Bà lẫn rồi, cứ hỏi thằng Thìn đi làm về chưa.', 'Chị nói: dạ sắp về.', { ask: 'Cưng nghĩ chị nói vậy có ác không?', opts: [{ text: 'Không. Bà cần nghe vậy.', reply: 'Ừ. Chị cũng cần nghe vậy.', set: { tu_thuong: 1 } }, { text: 'Nên nói thật với bà.', reply: 'Chị cũng muốn. Mà chị chưa nói thật được với chính chị.' }] }, 'Chị với ảnh... thôi. Bữa nào chị kể.', 'Đêm nay chạy cẩn thận. Ba giờ sáng thì về nhà đi cưng.'], { must: 'Chị Tư đã ngồi lên yên trước khi bạn kịp nói gì.' }),
      nguoi(G('baove'), ['Tôi nghỉ việc rồi. Đêm nay ca cuối.', 'Tôi coi lại hết băng của camera số bốn.', 'Người đội nón bảo hiểm đêm nào cũng đi từ trong kho ra cổng, đứng đợi, rồi biến mất lúc xe cậu chạy ngang.', 'Tấm hình tôi để trong túi áo khoác. Cậu giữ đi.']),
      ma(DAU, ['noshadow', 'pale'], ['call'], ['Em nhớ ra rồi. Không phải xe hoa bỏ quên em.', 'Em bước xuống trước. Em không muốn cưới.', 'Anh xe ôm chở em đi. Ảnh không hỏi vì sao.', 'Cảm ơn anh. Đi tới đây là được rồi.']),
      nguoi(HOA, [F.hoa_biet ? 'Tôi giữ lời, chưa nói với em An.' : 'Em An đi học lại rồi.', 'Em nhờ tôi đưa tờ giấy này cho "chú chạy xe của ba".', 'Tôi chưa từng nói gì với em. Em tự biết.', { ask: 'Cậu đọc bây giờ không?', opts: [{ text: 'Thầy đọc giùm tôi.', reply: '"Chú ơi, chú chở ba con về giùm con. Con để đèn."', set: { thu_an: 1 } }, { text: 'Để tôi đọc sau.', reply: 'Ừ. Để trong túi áo, bên trái.', set: { thu_an: 2 } }] }]),
      ma(NHI, ['float', 'still'], ['keep', 'money'], ['Chú ơi, con đếm xong rồi.', 'Giờ tới phiên con đi tìm.', 'Con tìm được chú Thìn rồi. Chú ngồi khóc ở chỗ có cái cống.', 'Con cho chú Thìn viên kẹo mà chú không cầm được.', 'Chú đi đón chú Thìn đi. Lẹ lên.'], { len: 1050 }),
      nguoi(BAY, ['Ba giờ kém mười rồi. Cậu tính đi thiệt hả?', 'Vậy nghe tôi dặn. Đêm nay cậu ta chưa về được đâu.', 'Còn mấy người chưa chịu nói thật. Còn người sống mắc nợ thì người chết chưa đi.', 'Nhưng cứ tới đi. Để cậu ta biết có người tới.']),
      ma(T.FINAL, ['noshadow', 'still'], ['keep', 'call'], ['Lâu rồi mới có người nhận cuốc này.', 'Cậu giữ xe kỹ. Tôi nghe tiếng máy là biết.', F.thu_an ? 'Trong túi áo cậu có thư của con tôi. Đừng đọc cho tôi nghe. Tôi mà nghe thì không ngồi yên được.' : 'Con tôi học giỏi không?', 'Tới cổng chùa thì cậu cứ chạy. Tôi sẽ thử đi vô.', 'Lần nào cũng vậy. Tới đây là chân tôi quay lại.'], { fare: 0, len: 1200, must: 'Người đàn ông không nói gì. Bạn cũng không nổ máy bỏ đi được.' }),
    ],
    outro: (F) => ['Qua cổng chùa, yên sau vẫn nặng. Tới đầu xóm Cây Dương mới nhẹ đi. Căn nhà cuối hẻm để đèn hiên tới sáng.', 'Trên app, cuốc cuối cùng ghi: "Chưa hoàn thành". Bên dưới là một nút bấm: "Nhận lại cuốc này sau".', 'Hết chương 1.'],
    clues: () => ['Bé An biết bạn đang chạy xe của ba em, dù chưa ai nói.', 'Anh Thìn chưa vào được cổng chùa vì còn người sống chưa nói thật.', 'Phải tìm người lái xe đuôi 71.'],
  });
  root.NV = { G, nguoi, ma, TU, HOA, NHI, VESO, KHOA, BAY, DAU, TAI }; // dùng chung cho các chương sau
  if (node) module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
