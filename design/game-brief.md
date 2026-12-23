# Cuốc Xe Đêm — brief bản đầu

Kinh dị 3D góc nhìn thứ nhất, chơi trên máy tính, sáu cuốc một đêm. Web (three.js), cuocxedem.tanninh.id.vn.

## Ý chính
Bạn chạy xe ôm công nghệ ca 23 giờ đến 3 giờ sáng ở một thị trấn ven sông (tên bịa). Đêm nay có 6 cuốc.
Có khách không phải người. Soi dấu hiệu rồi quyết định: CHỞ hay BỎ CHẠY.

## Một cuốc
1. App báo cuốc: tên, ảnh mô tả, điểm đón, điểm đến, ghi chú.
2. Chạy tới điểm đón (A/D lách, W ga, S phanh; ổ gà, chó, xe ngược chiều).
3. Dừng cạnh khách. Rọi đèn, hỏi tối đa 2 câu, so với app. Mỗi khách ma có ít nhất 2 dấu hiệu tìm được.
4. Chọn chở / bỏ chạy.
   - Người + chở: chuyến yên hoặc có chuyện vặt, được tiền.
   - Người + bỏ chạy: mất sao.
   - Ma + bỏ chạy: thoát, được cộng "vía".
   - Ma + chở: chuyến ám. Giữ Q nhìn gương, làm đúng nội quy thì sống, sai thì mất vía.
5. Hết 3 vía là thua. Dưới 3,0 sao là bị khoá app. Qua 6 cuốc là về tới nhà.

## Nội quy tài xế đêm (vừa là luật chơi vừa là không khí)
- Khách không có bóng dưới đèn: đừng chở.
- Có người gọi tên từ phía sau: đừng quay đầu (không bấm Q lúc đó).
- Gương trống mà yên xe vẫn nặng: đừng giảm ga cho tới khi qua cổng chùa.
- Khách đưa tiền ướt hoặc tiền âm phủ: đừng cầm.

## Chơi lại
Khách nào là ma, dấu hiệu nào lộ ra được bốc theo seed mỗi đêm. Cuốc 1 luôn là người (dạy chơi), cuốc 6 là cuốc cốt truyện.

## Hình và tiếng
Đường đêm nhiều sương, đèn đường vàng cách quãng, đèn pha là nguồn sáng chính, tay lái + hai gương + điện thoại gắn trên ghi đông luôn trong khung hình.
Tiếng thật CC0. Sợ từ từ; tối đa 2 cú giật mình một đêm.

## Tránh
Không dùng tên hay màu của hãng xe công nghệ thật, không vụ án thật, không địa chỉ thật, không máu me.
Ngoài phạm vi bản đầu: điện thoại, nhiều đêm, tiếng Anh.

## Kiến trúc
config.js (số) · story.js (khách, dấu hiệu, lời thoại) · sim.js (luật, không đụng DOM, bot node chạy được) · gfx.js · audio.js · main.js

## Phải kiểm trước khi giao
- Bot node: 500 đêm ngẫu nhiên, đêm nào cũng thắng được nếu đoán đúng; ma nào cũng có từ 2 dấu hiệu; người thật không có dấu hiệu ma chắc chắn.
- Chromium bấm phím thật từ tiêu đề đến kết; các màn thua; 0 lỗi trang.
- Quét Impeccable menu; RTX trên máy nhà từ 60 FPS.
