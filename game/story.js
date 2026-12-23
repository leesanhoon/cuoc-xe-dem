// Khách, dấu hiệu, lời thoại. Mọi tên người và địa danh đều bịa.
(function (root) {
  const RULES = [
    'Khách không có bóng dưới đèn đường: đừng chở.',
    'Nghe gọi tên từ phía sau: đừng nhìn gương.',
    'Gương trống mà yên vẫn nặng: đừng giảm ga cho tới khi qua cổng chùa.',
    'Khách đưa tiền ướt hoặc tiền âm phủ: đừng cầm.',
  ];
  // Dấu hiệu nhìn thấy. hard = chỉ ma mới có. soft = người thật cũng có thể có.
  const LOOKS = {
    noshadow: { hard: true, note: 'Không có bóng dưới đèn đường' },
    float: { hard: true, note: 'Bàn chân không chạm đất' },
    wet: { hard: false, note: 'Ướt sũng dù trời không mưa' },
    pale: { hard: false, note: 'Mặt trắng bệch' },
    still: { hard: false, note: 'Đứng im, không chớp mắt' },
  };
  const QUESTIONS = [
    { id: 'name', text: 'Anh chị đặt xe tên gì ạ?' },
    { id: 'dest', text: 'Mình về đâu ạ?' },
    { id: 'late', text: 'Sao khuya vậy còn ở đây?' },
  ];
  // app: thông tin trên điện thoại. human/ghost: câu trả lời; [lời, có phải dấu hiệu ma không]
  const GUESTS = [
    { id: 'yta', model: 'jacket', name: 'Thu Hà', look: 'Áo khoác xanh', from: 'Trạm y tế Bến Đá', to: 'Hẻm 12 chợ Cũ', shirt: '#3f7fa6', bottom: '#e8e8ea',
      human: { name: 'Hà, Thu Hà đó anh.', dest: 'Hẻm 12 chợ Cũ, tới đầu hẻm là được.', late: 'Em vừa hết ca trực. Đứng mà muốn ngủ luôn.' },
      ghost: { name: 'Hà... ai cũng gọi em là Hà. Lâu rồi không ai gọi.', dest: 'Chợ Cũ. Cái chợ trước hồi cháy đó anh.', late: 'Ca trực của em chưa bao giờ hết.' },
      talk: ['Anh chạy đêm hoài không sợ hả?', 'Tới đầu hẻm anh bấm còi giùm, mẹ em chờ cửa.'] },
    { id: 'sinhvien', model: 'long', name: 'Quốc Bảo', look: 'Áo thun cam', from: 'Quán net Sao Khuya', to: 'Ký túc xá dốc Gòn', shirt: '#c96a2b', bottom: '#2b3550',
      human: { name: 'Bảo nha anh. Quốc Bảo.', dest: 'Ký túc xá dốc Gòn. Anh chạy lẹ giùm, em trễ giờ cổng.', late: 'Em chơi net quên giờ. Đừng nói mẹ em nha.' },
      ghost: { name: 'Trên app ghi tên gì thì em tên đó.', dest: 'Dốc Gòn. Chỗ khúc cua, có cái miếu nhỏ. Em ở đó.', late: 'Em chờ xe từ hồi mùa mưa năm ngoái.' },
      talk: ['Anh ơi trong túi anh có sạc không?', 'Qua khúc này sóng yếu ghê.'] },
    { id: 'nhau', model: 'suit', name: 'Chú Tám', look: 'Áo trắng, thắt cà vạt', from: 'Nhà hàng Bến Xưa', to: 'Khu dân cư Vườn Xoài', shirt: '#e6e2d6', bottom: '#33343a',
      human: { name: 'Tám! Tám đây. Cháu tên gì?', dest: 'Vườn Xoài. Nhà có cái cổng xanh, à không, cổng vàng.', late: 'Tiệc công ty. Uống có ba ly à... ba ly lớn.' },
      ghost: { name: 'Tám. Trên bia họ khắc đủ họ tên.', dest: 'Vườn Xoài. Hồi đó còn là nghĩa địa, giờ xây nhà hết rồi.', late: 'Tiệc tan lâu rồi. Không ai đưa chú về.' },
      talk: ['Cháu chạy vững đó. Hơn tài xế công ty chú.', 'Khoan, để chú hát một bài.'] },
    { id: 'baba', model: 'casual', name: 'Bà Sáu Lành', look: 'Áo nâu, tóc bạc', from: 'Đầu cầu Ván', to: 'Xóm Lò Gạch', shirt: '#6d4a35', bottom: '#241f1d', hair: '#c9c6c0',
      human: { name: 'Bà Sáu. Cháu nội bà đặt xe giùm, bà đâu biết bấm.', dest: 'Xóm Lò Gạch, nhà có giàn bầu.', late: 'Bà đi thăm con bé mới sinh. Ham bồng nên về trễ.' },
      ghost: { name: 'Sáu Lành. Con kêu tên bà nhỏ thôi, đừng để nó nghe.', dest: 'Xóm Lò Gạch. Hai đồng một cuốc phải không con?', late: 'Bà đợi đò. Mà người ta bỏ đò, xây cầu rồi.' },
      talk: ['Chạy từ từ thôi con, đường còn dài.', 'Con ăn uống gì chưa?'] },
    { id: 'hatcheo', model: 'dress', name: 'Mỹ Lệ', look: 'Váy đỏ', from: 'Rạp hát Bình Minh', to: 'Chung cư Hải Âu', shirt: '#a3232c', bottom: '#a3232c',
      human: { name: 'Lệ. Mỹ Lệ, nghệ danh thôi anh.', dest: 'Chung cư Hải Âu, lô B.', late: 'Em vừa diễn xong. Chưa kịp tẩy trang, anh đừng giật mình.' },
      ghost: { name: 'Mỹ Lệ. Tên em còn trên tấm áp phích đó, anh thấy không?', dest: 'Hải Âu, tầng mười ba. Thang máy không có số đó đâu.', late: 'Khán giả về hết rồi. Rạp đóng cửa hai mươi năm rồi.' },
      talk: ['Anh có hay đi coi hát không?', 'Gió mát ghê. Em ngồi trong rạp ngộp cả tối.'] },
    { id: 'baove', model: 'long', name: 'Anh Lực', look: 'Áo bảo vệ xanh đậm', from: 'Kho lạnh số 4', to: 'Phòng trọ Cây Bàng', shirt: '#2a3b57', bottom: '#1d222c',
      human: { name: 'Lực. Tôi làm bảo vệ kho.', dest: 'Trọ Cây Bàng, dãy trong cùng.', late: 'Đổi ca. Thằng kia tới trễ một tiếng.' },
      ghost: { name: 'Lực. Bảng tên còn gắn đây, mà chữ mờ hết rồi.', dest: 'Cây Bàng. Phòng tôi chắc có người khác thuê rồi.', late: 'Họ khoá cửa kho. Quên là tôi còn ở trong.' },
      talk: ['Làm đêm cực ha anh em mình.', 'Đoạn này hay có chó chạy ngang, coi chừng.'] },
    { id: 'cauca', model: 'tee', name: 'Út Đen', look: 'Áo xám, quần xắn', from: 'Bờ kè sông Trẹm', to: 'Bến ghe Nhỏ', shirt: '#6f7770', bottom: '#4d4436',
      human: { name: 'Út Đen. Coi vậy chứ da tôi trắng.', dest: 'Bến ghe Nhỏ. Ghe tôi cột ở đó.', late: 'Đi câu. Được đúng một con, thả luôn rồi.' },
      ghost: { name: 'Út. Người dưới sông kêu tôi là Út.', dest: 'Bến ghe Nhỏ. Người ta vớt tôi lên ở đó.', late: 'Tôi lội từ chiều. Nước lạnh lắm chú.' },
      talk: ['Trăng này là cá không ăn.', 'Nghe tiếng ếch không? Mai mưa đó.'] },
  ];
  // Người thật cũng có thể trông đáng ngờ; phải có lời giải thích kèm theo.
  const EXCUSE = { wet: 'Ướt hết trơn, nãy em trượt chân xuống mương.', pale: 'Mặt tái vậy thôi, tại tụt đường huyết.', still: 'Xin lỗi, nãy giờ đứng mà ngủ gật.' };
  const FINAL = {
    id: 'cuoi', model: 'tee', name: 'Không có tên', look: 'Áo khoác tài xế cũ', from: 'Cây số 13', to: 'Nhà', shirt: '#8a5a2a', bottom: '#2a2a2e',
    ghost: { name: 'Tôi chạy chiếc xe này trước cậu.', dest: 'Về nhà. Cuốc cuối của tôi chưa chạy xong.', late: 'Đêm đó tôi quay đầu lại. Cậu đừng làm vậy.' },
    talk: ['Xe còn êm ha. Tôi giữ kỹ lắm.', 'Tới cổng chùa thì cứ chạy thẳng. Đừng chờ tôi.'],
  };
  const GHOST_RIDE = ['Yên xe trĩu xuống, lạnh ngắt.', 'Đường này... mình đi qua chưa?'];
  const CALLS = ['Anh ơi... nhìn em nè.', 'Quay lại đây một chút thôi...', 'Rớt đồ rồi kìa, nhìn lại đi.'];
  const S = { RULES, LOOKS, QUESTIONS, GUESTS, EXCUSE, FINAL, GHOST_RIDE, CALLS };
  root.STORY = S;
  if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
