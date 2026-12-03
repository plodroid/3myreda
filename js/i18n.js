'use strict';
/* ============================================================
   LANGUAGES — one pack per language. Lines follow KEYS / the product
   order in data.js / the category order. tests/check.js verifies counts.
   ============================================================ */
const KEYS = 'search,all,flash,ends,hot,newest,low,high,rated,items,none,add,added,saved,unsaved,cart,wish,shop,emptyCart,emptyWish,subtotal,discount,shipping,free,total,toFree,gotFree,promo,apply,badPromo,okPromo,remove,size,chooseSize,qty,maxStock,sold,claimed,bf,bfSub,shopNow,slideShip,slideSpin,spin,spinTitle,spinHint,won,related,demo,checkout,email,name,address,city,zip,card,expiry,cvc,demoCard,declineHint,pay,processing,errReq,errEmail,errZip,errCard,errExpiry,errCvc,declined,thanks,order,keep,back,close,language,currency,save,shipNote,under'.split(',');
const LANGS = {};
function addLang(code, label, locale, ui, names, cats, blurbs) {
  const lines = (s) => s.trim().split('\n');
  LANGS[code] = { label, locale, count: lines(ui).length, ui: Object.fromEntries(lines(ui).map((v, i) => [KEYS[i], v])), names: lines(names), cats: cats.split('|'), blurbs: lines(blurbs) };
}

addLang('en', 'English', 'en-US', `Search anything
All
Flash deals
Ends in
Hot
New in
Price ↑
Price ↓
Top rated
Items: {n}
Nothing found. Try another word.
Add to cart
Added to cart
Saved to wishlist
Removed from wishlist
Cart
Wishlist
Shop
Your cart is empty
Nothing saved yet
Subtotal
Discount
Shipping
FREE
Total
Add {a} more for free shipping
Free shipping unlocked!
Promo code
Apply
That code isn’t valid
{c} applied
Remove
Size
Pick a size first
Quantity
No more stock
{n} sold
{n}% claimed
BLACK FRIDAY
Up to {n}% off everything
Shop now
Free shipping over {a}
Spin and win coupons
Spin
Lucky Spin
One spin, one coupon. Good luck!
You won {c}!
You may also like
Demo store — no real orders or payments
Checkout
Email
Full name
Address
City
Postal code
Card number
Expiry (MM/YY)
CVC
Use demo card
Try 4000 0000 0000 0002 to see a declined card
Pay {a}
Processing…
This field is required
Enter a valid email
Enter a valid postal code
That card number isn’t valid
Enter a future date (MM/YY)
CVC needs 3 or 4 digits
Card declined (simulated). Try another card.
Order placed!
Order {n}
Keep shopping
Back
Close
Language
Currency
Save to wishlist
Ships in 3–7 days (demo)
Under {a}`,
`Rhinestone Cross Plaid Flannel
Color-Screen Smartwatch
Air Fryer
Ionic Hair Dryer
Tactical Hiking Backpack
Two-Tone Mug
Aviator Sunglasses
LED Headlamp
Drawing Tablet
Weekender Duffel
Bike Helmet
Gold Mesh Watch
Bamboo Lid Glass Jar
Hiking Boots
Bike Computer
Ski Goggles
Suede Loafers
Waterproof Dry Bag
Snowboard
Salt & Pepper Mills
Rugged Sports Watch
Metal Candle Holder
Insulated Hooded Jacket
Pocket Compass`, 'Fashion|Tech|Home|Outdoor|Bags',
`Fresh fits at wild prices.
Smart gadgets that earn their battery.
Little upgrades for every room.
Gear for the next adventure.
Carry everything, stress nothing.`);

addLang('zh', '简体中文', 'zh-CN', `搜索任意商品
全部
限时秒杀
距结束
热门
新品
价格从低到高
价格从高到低
好评优先
商品数：{n}
没有找到，换个关键词试试
加入购物车
已加入购物车
已收藏
已取消收藏
购物车
收藏
商城
购物车是空的
还没有收藏
小计
优惠
运费
免费
合计
再买 {a} 即可包邮
已享包邮！
优惠码
使用
优惠码无效
已使用 {c}
删除
尺码
请先选择尺码
数量
库存不足
已售 {n}
已抢 {n}%
黑色星期五
全场低至 {n}% 优惠
立即抢购
满 {a} 包邮
转盘抽优惠券
抽奖
幸运大转盘
一次机会，一张券。祝你好运！
恭喜获得 {c}！
猜你喜欢
演示商城 — 不产生真实订单或付款
结算
电子邮箱
姓名
详细地址
城市
邮政编码
银行卡号
有效期（月/年）
安全码
使用测试卡
输入 4000 0000 0000 0002 可演示支付失败
支付 {a}
处理中…
此项必填
请输入有效邮箱
请输入有效邮编
卡号无效
请输入未过期的日期（月/年）
安全码应为 3 或 4 位数字
支付被拒绝（模拟），请换一张卡
下单成功！
订单号 {n}
继续购物
返回
关闭
语言
货币
加入收藏
3–7 天发货（演示）
低于 {a}`,
`水钻十字格纹法兰绒衬衫
彩屏智能手表
空气炸锅
负离子吹风机
战术登山背包
双色马克杯
飞行员太阳镜
LED 头灯
手绘数位板
旅行手提包
自行车头盔
金色网带手表
竹盖玻璃储物罐
登山靴
自行车码表
滑雪镜
麂皮乐福鞋
防水收纳袋
单板滑雪板
盐和胡椒研磨器
户外运动手表
金属烛台
保暖连帽外套
便携指南针`, '时尚|数码|家居|户外|箱包',
`潮流穿搭，价格超值。
实用好玩的智能装备。
让每个房间都升级一点。
为下一次冒险做好准备。
装得下一切，轻松出行。`);

addLang('id', 'Bahasa Indonesia', 'id-ID', `Cari apa saja
Semua
Flash sale
Berakhir dalam
Terlaris
Terbaru
Harga ↑
Harga ↓
Rating tertinggi
Produk: {n}
Tidak ditemukan. Coba kata lain.
Tambah ke keranjang
Masuk keranjang
Disimpan ke favorit
Dihapus dari favorit
Keranjang
Favorit
Toko
Keranjangmu kosong
Belum ada favorit
Subtotal
Diskon
Ongkir
GRATIS
Total
Tambah {a} lagi untuk gratis ongkir
Gratis ongkir didapat!
Kode promo
Pakai
Kode tidak valid
{c} dipakai
Hapus
Ukuran
Pilih ukuran dulu
Jumlah
Stok habis
{n} terjual
{n}% diklaim
BLACK FRIDAY
Diskon hingga {n}% untuk semua
Belanja sekarang
Gratis ongkir di atas {a}
Putar dan menangkan kupon
Putar
Roda Keberuntungan
Satu putaran, satu kupon. Semoga beruntung!
Kamu dapat {c}!
Kamu mungkin suka
Toko demo — tanpa pesanan atau pembayaran asli
Checkout
Email
Nama lengkap
Alamat
Kota
Kode pos
Nomor kartu
Berlaku (BB/TT)
CVC
Pakai kartu demo
Coba 4000 0000 0000 0002 untuk kartu ditolak
Bayar {a}
Memproses…
Wajib diisi
Masukkan email yang valid
Masukkan kode pos yang valid
Nomor kartu tidak valid
Masukkan tanggal yang akan datang (BB/TT)
CVC harus 3 atau 4 angka
Kartu ditolak (simulasi). Coba kartu lain.
Pesanan berhasil!
Pesanan {n}
Lanjut belanja
Kembali
Tutup
Bahasa
Mata uang
Simpan ke favorit
Dikirim dalam 3–7 hari (demo)
Di bawah {a}`,
`Flanel Kotak Salib Berkilau
Jam Pintar Layar Warna
Air Fryer
Pengering Rambut Ion
Ransel Hiking Taktis
Mug Dua Warna
Kacamata Aviator
Lampu Kepala LED
Tablet Gambar
Tas Duffel Akhir Pekan
Helm Sepeda
Jam Tangan Mesh Emas
Toples Kaca Tutup Bambu
Sepatu Boot Hiking
Komputer Sepeda
Kacamata Ski
Loafer Suede
Tas Kering Anti Air
Papan Salju
Penggiling Garam & Lada
Jam Olahraga Tangguh
Tempat Lilin Logam
Jaket Hoodie Hangat
Kompas Saku`, 'Fesyen|Elektronik|Rumah|Outdoor|Tas',
`Gaya segar dengan harga gila.
Gadget pintar yang benar-benar berguna.
Peningkatan kecil untuk tiap ruangan.
Perlengkapan untuk petualangan berikutnya.
Bawa semuanya tanpa repot.`);

addLang('ms', 'Bahasa Melayu', 'ms-MY', `Cari apa sahaja
Semua
Jualan kilat
Tamat dalam
Popular
Terbaharu
Harga ↑
Harga ↓
Penarafan tertinggi
Produk: {n}
Tiada hasil. Cuba perkataan lain.
Tambah ke troli
Ditambah ke troli
Disimpan ke senarai hajat
Dibuang daripada senarai hajat
Troli
Senarai hajat
Kedai
Troli anda kosong
Belum ada simpanan
Jumlah kecil
Diskaun
Penghantaran
PERCUMA
Jumlah
Tambah {a} lagi untuk penghantaran percuma
Penghantaran percuma dibuka!
Kod promo
Guna
Kod tidak sah
{c} digunakan
Buang
Saiz
Pilih saiz dahulu
Kuantiti
Stok habis
{n} terjual
{n}% ditebus
BLACK FRIDAY
Diskaun sehingga {n}% untuk semua
Beli sekarang
Penghantaran percuma melebihi {a}
Putar dan menang kupon
Putar
Roda Bertuah
Satu putaran, satu kupon. Semoga berjaya!
Anda menang {c}!
Anda mungkin suka
Kedai demo — tiada pesanan atau bayaran sebenar
Bayar
E-mel
Nama penuh
Alamat
Bandar
Poskod
Nombor kad
Tamat tempoh (BB/TT)
CVC
Guna kad demo
Cuba 4000 0000 0000 0002 untuk kad ditolak
Bayar {a}
Memproses…
Ruangan ini wajib
Masukkan e-mel yang sah
Masukkan poskod yang sah
Nombor kad tidak sah
Masukkan tarikh akan datang (BB/TT)
CVC perlu 3 atau 4 digit
Kad ditolak (simulasi). Cuba kad lain.
Pesanan berjaya!
Pesanan {n}
Teruskan membeli
Kembali
Tutup
Bahasa
Mata wang
Simpan ke senarai hajat
Dihantar dalam 3–7 hari (demo)
Bawah {a}`,
`Kemeja Flanel Kotak Salib Berkilau
Jam Pintar Skrin Warna
Penggoreng Udara
Pengering Rambut Ion
Beg Galas Hiking Taktikal
Kole Dua Warna
Cermin Mata Aviator
Lampu Kepala LED
Tablet Lukisan
Beg Duffel Hujung Minggu
Topi Keledar Basikal
Jam Jaring Emas
Balang Kaca Penutup Buluh
Kasut But Hiking
Komputer Basikal
Gogal Ski
Loafer Suede
Beg Kering Kalis Air
Papan Salji
Pengisar Garam & Lada
Jam Sukan Lasak
Pemegang Lilin Logam
Jaket Berhud Tebal
Kompas Poket`, 'Fesyen|Teknologi|Rumah|Luar|Beg',
`Gaya segar pada harga hebat.
Gajet pintar yang berbaloi.
Naik taraf kecil untuk setiap bilik.
Kelengkapan untuk pengembaraan seterusnya.
Bawa semuanya tanpa susah.`);

addLang('ja', '日本語', 'ja-JP', `何でも検索
すべて
タイムセール
終了まで
人気
新着
価格の安い順
価格の高い順
高評価順
商品数：{n}
見つかりません。別の言葉でお試しください
カートに入れる
カートに追加しました
お気に入りに保存しました
お気に入りから削除しました
カート
お気に入り
ショップ
カートは空です
保存した商品はありません
小計
割引
送料
無料
合計
あと {a} で送料無料
送料無料になりました！
クーポンコード
適用
無効なコードです
{c} を適用しました
削除
サイズ
先にサイズを選んでください
数量
在庫がありません
{n} 点販売
{n}% 獲得済み
ブラックフライデー
全品最大 {n}% オフ
今すぐ買う
{a} 以上で送料無料
回してクーポンGET
回す
ラッキールーレット
一回だけの運試し。がんばって！
{c} が当たりました！
こちらもおすすめ
デモストア — 実際の注文・支払いはありません
レジに進む
メールアドレス
氏名
住所
市区町村
郵便番号
カード番号
有効期限（月/年）
セキュリティコード
テストカードを使う
4000 0000 0000 0002 で決済失敗を試せます
{a} を支払う
処理中…
必須項目です
正しいメールアドレスを入力してください
正しい郵便番号を入力してください
カード番号が無効です
将来の日付を入力してください（月/年）
3〜4桁の数字を入力してください
カードが拒否されました（模擬）。別のカードをお試しください
注文が完了しました！
注文番号 {n}
買い物を続ける
戻る
閉じる
言語
通貨
お気に入りに追加
3〜7日で発送（デモ）
{a} 未満`,
`ラインストーン十字チェックネルシャツ
カラー画面スマートウォッチ
ノンフライヤー
イオンヘアドライヤー
タクティカル登山リュック
ツートンマグカップ
ティアドロップサングラス
LEDヘッドランプ
お絵かきタブレット
週末ボストンバッグ
自転車ヘルメット
ゴールドメッシュ腕時計
竹ふたガラス保存容器
トレッキングブーツ
サイクルコンピューター
スキーゴーグル
スエードローファー
防水ドライバッグ
スノーボード
塩こしょうミル
タフスポーツウォッチ
メタルキャンドルホルダー
中綿フードジャケット
ポケットコンパス`, 'ファッション|ガジェット|ホーム|アウトドア|バッグ',
`お得すぎる新作コーデ。
毎日使える便利ガジェット。
どの部屋もちょっとアップグレード。
次の冒険のための装備。
何でも入って、らくらく持ち運び。`);

addLang('ko', '한국어', 'ko-KR', `무엇이든 검색
전체
타임 특가
종료까지
인기
신상품
낮은 가격순
높은 가격순
평점순
상품 수: {n}
결과가 없어요. 다른 검색어를 써보세요
장바구니 담기
장바구니에 담았어요
찜 목록에 저장했어요
찜 목록에서 삭제했어요
장바구니
찜
쇼핑
장바구니가 비어 있어요
찜한 상품이 없어요
상품 금액
할인
배송비
무료
총액
{a} 더 담으면 무료배송
무료배송 달성!
쿠폰 코드
적용
유효하지 않은 코드예요
{c} 적용됨
삭제
사이즈
사이즈를 먼저 선택하세요
수량
재고가 없어요
{n}개 판매
{n}% 소진
블랙 프라이데이
전 상품 최대 {n}% 할인
지금 구매
{a} 이상 무료배송
돌리고 쿠폰 받기
돌리기
행운의 룰렛
한 번의 기회, 한 장의 쿠폰. 행운을 빌어요!
{c} 당첨!
이런 상품은 어때요
데모 스토어 — 실제 주문이나 결제는 없습니다
결제하기
이메일
이름
주소
도시
우편번호
카드 번호
유효기간 (월/년)
CVC
테스트 카드 사용
4000 0000 0000 0002 로 결제 거절을 확인하세요
{a} 결제
처리 중…
필수 항목이에요
올바른 이메일을 입력하세요
올바른 우편번호를 입력하세요
카드 번호가 올바르지 않아요
미래 날짜를 입력하세요 (월/년)
CVC는 3~4자리 숫자예요
카드가 거절됐어요(모의). 다른 카드를 사용하세요
주문 완료!
주문번호 {n}
계속 쇼핑하기
뒤로
닫기
언어
통화
찜하기
3~7일 내 발송 (데모)
{a} 미만`,
`큐빅 십자가 체크 플란넬 셔츠
컬러 스크린 스마트워치
에어프라이어
이온 헤어드라이어
택티컬 등산 배낭
투톤 머그컵
보잉 선글라스
LED 헤드랜턴
드로잉 태블릿
위켄더 더플백
자전거 헬멧
골드 메쉬 시계
대나무 뚜껑 유리병
등산화
자전거 속도계
스키 고글
스웨이드 로퍼
방수 드라이백
스노보드
소금 후추 그라인더
터프 스포츠 시계
메탈 캔들 홀더
패딩 후드 재킷
휴대용 나침반`, '패션|디지털|홈|아웃도어|가방',
`놀라운 가격의 새 스타일.
쓸모 있는 스마트 기기.
모든 공간을 위한 작은 업그레이드.
다음 모험을 위한 장비.
다 담고 가볍게 떠나요.`);

addLang('vi', 'Tiếng Việt', 'vi-VN', `Tìm bất cứ thứ gì
Tất cả
Giảm giá chớp nhoáng
Kết thúc sau
Bán chạy
Hàng mới
Giá ↑
Giá ↓
Đánh giá cao
Sản phẩm: {n}
Không tìm thấy. Thử từ khác nhé.
Thêm vào giỏ
Đã thêm vào giỏ
Đã lưu yêu thích
Đã bỏ yêu thích
Giỏ hàng
Yêu thích
Cửa hàng
Giỏ hàng đang trống
Chưa lưu gì cả
Tạm tính
Giảm giá
Vận chuyển
MIỄN PHÍ
Tổng cộng
Mua thêm {a} để được miễn phí vận chuyển
Đã được miễn phí vận chuyển!
Mã giảm giá
Áp dụng
Mã không hợp lệ
Đã áp dụng {c}
Xóa
Kích cỡ
Hãy chọn kích cỡ trước
Số lượng
Hết hàng
Đã bán {n}
Đã săn {n}%
BLACK FRIDAY
Giảm đến {n}% toàn bộ
Mua ngay
Miễn phí vận chuyển từ {a}
Quay để trúng mã
Quay
Vòng quay may mắn
Một lượt quay, một mã giảm. Chúc may mắn!
Bạn trúng {c}!
Có thể bạn sẽ thích
Cửa hàng mẫu — không có đơn hàng hay thanh toán thật
Thanh toán
Email
Họ và tên
Địa chỉ
Thành phố
Mã bưu điện
Số thẻ
Hết hạn (TT/NN)
CVC
Dùng thẻ mẫu
Thử 4000 0000 0000 0002 để xem thẻ bị từ chối
Trả {a}
Đang xử lý…
Trường bắt buộc
Nhập email hợp lệ
Nhập mã bưu điện hợp lệ
Số thẻ không hợp lệ
Nhập ngày trong tương lai (TT/NN)
CVC gồm 3 hoặc 4 chữ số
Thẻ bị từ chối (mô phỏng). Hãy thử thẻ khác.
Đặt hàng thành công!
Đơn hàng {n}
Tiếp tục mua sắm
Quay lại
Đóng
Ngôn ngữ
Tiền tệ
Lưu vào yêu thích
Giao trong 3–7 ngày (mẫu)
Dưới {a}`,
`Áo flannel kẻ ô thánh giá đính đá
Đồng hồ thông minh màn hình màu
Nồi chiên không dầu
Máy sấy tóc ion
Ba lô leo núi chiến thuật
Cốc hai màu
Kính râm phi công
Đèn đội đầu LED
Bảng vẽ điện tử
Túi du lịch cuối tuần
Mũ bảo hiểm xe đạp
Đồng hồ dây lưới vàng
Hũ thủy tinh nắp tre
Giày leo núi
Đồng hồ tốc độ xe đạp
Kính trượt tuyết
Giày lười da lộn
Túi khô chống nước
Ván trượt tuyết
Cối xay muối tiêu
Đồng hồ thể thao bền bỉ
Đế nến kim loại
Áo khoác phao có mũ
La bàn bỏ túi`, 'Thời trang|Công nghệ|Nhà cửa|Dã ngoại|Túi',
`Phong cách mới, giá cực hời.
Đồ công nghệ đáng đồng tiền.
Nâng cấp nhỏ cho mọi căn phòng.
Trang bị cho chuyến phiêu lưu tiếp theo.
Mang tất cả, chẳng lo gì.`);

addLang('th', 'ไทย', 'th-TH', `ค้นหาอะไรก็ได้
ทั้งหมด
แฟลชเซล
สิ้นสุดใน
ยอดฮิต
มาใหม่
ราคาต่ำไปสูง
ราคาสูงไปต่ำ
คะแนนสูงสุด
สินค้า: {n}
ไม่พบสินค้า ลองคำอื่น
ใส่ตะกร้า
ใส่ตะกร้าแล้ว
บันทึกเป็นรายการโปรดแล้ว
ลบจากรายการโปรดแล้ว
ตะกร้า
รายการโปรด
ร้านค้า
ตะกร้าว่างเปล่า
ยังไม่มีรายการโปรด
ยอดรวมสินค้า
ส่วนลด
ค่าจัดส่ง
ฟรี
รวมทั้งหมด
ซื้อเพิ่ม {a} เพื่อส่งฟรี
ได้ส่งฟรีแล้ว!
โค้ดส่วนลด
ใช้
โค้ดไม่ถูกต้อง
ใช้ {c} แล้ว
ลบ
ไซซ์
กรุณาเลือกไซซ์ก่อน
จำนวน
สินค้าหมด
ขายแล้ว {n}
ถูกจองแล้ว {n}%
แบล็กฟรายเดย์
ลดสูงสุด {n}% ทั้งร้าน
ช้อปเลย
ส่งฟรีเมื่อซื้อครบ {a}
หมุนลุ้นคูปอง
หมุน
วงล้อนำโชค
หมุนหนึ่งครั้ง ได้คูปองหนึ่งใบ ขอให้โชคดี!
คุณได้ {c}!
สินค้าที่คุณอาจชอบ
ร้านสาธิต — ไม่มีคำสั่งซื้อหรือการชำระเงินจริง
ชำระเงิน
อีเมล
ชื่อ-นามสกุล
ที่อยู่
เมือง
รหัสไปรษณีย์
หมายเลขบัตร
วันหมดอายุ (ดด/ปป)
CVC
ใช้บัตรทดสอบ
ลอง 4000 0000 0000 0002 เพื่อดูบัตรถูกปฏิเสธ
จ่าย {a}
กำลังดำเนินการ…
จำเป็นต้องกรอก
กรอกอีเมลให้ถูกต้อง
กรอกรหัสไปรษณีย์ให้ถูกต้อง
หมายเลขบัตรไม่ถูกต้อง
กรอกวันที่ในอนาคต (ดด/ปป)
CVC ต้องมี 3 หรือ 4 หลัก
บัตรถูกปฏิเสธ (จำลอง) ลองบัตรอื่น
สั่งซื้อสำเร็จ!
คำสั่งซื้อ {n}
ช้อปต่อ
กลับ
ปิด
ภาษา
สกุลเงิน
เพิ่มในรายการโปรด
จัดส่งใน 3–7 วัน (สาธิต)
ต่ำกว่า {a}`,
`เสื้อเชิ้ตแฟลนเนลลายสก็อตกางเขนเพชร
สมาร์ตวอตช์จอสี
หม้อทอดไร้น้ำมัน
ไดร์เป่าผมไอออน
เป้เดินป่าสายลุย
แก้วมัคสองสี
แว่นกันแดดนักบิน
ไฟฉายคาดหัว LED
แท็บเล็ตวาดรูป
กระเป๋าเดินทางสุดสัปดาห์
หมวกกันน็อกจักรยาน
นาฬิกาสายถักสีทอง
โหลแก้วฝาไม้ไผ่
รองเท้าเดินป่า
ไมล์จักรยาน
แว่นสกี
โลฟเฟอร์หนังกลับ
ถุงกันน้ำ
สโนว์บอร์ด
ที่บดเกลือและพริกไทย
นาฬิกาสปอร์ตสุดทน
เชิงเทียนโลหะ
แจ็กเก็ตบุนวมมีฮู้ด
เข็มทิศพกพา`, 'แฟชั่น|ไอที|บ้าน|กลางแจ้ง|กระเป๋า',
`ลุคใหม่ในราคาสุดคุ้ม
แกดเจ็ตฉลาดที่ใช้ได้จริง
อัปเกรดเล็ก ๆ ให้ทุกห้อง
อุปกรณ์สำหรับการผจญภัยครั้งต่อไป
พกได้ทุกอย่างแบบสบาย ๆ`);

addLang('hi', 'हिन्दी', 'hi-IN', `कुछ भी खोजें
सभी
फ़्लैश डील
समाप्त होने में
लोकप्रिय
नया
कीमत ↑
कीमत ↓
सर्वोच्च रेटिंग
उत्पाद: {n}
कुछ नहीं मिला। दूसरा शब्द आज़माएँ।
कार्ट में डालें
कार्ट में जोड़ा गया
विशलिस्ट में सहेजा गया
विशलिस्ट से हटाया गया
कार्ट
विशलिस्ट
दुकान
आपका कार्ट खाली है
अभी कुछ सहेजा नहीं
उप-योग
छूट
शिपिंग
मुफ़्त
कुल
मुफ़्त शिपिंग के लिए {a} और जोड़ें
मुफ़्त शिपिंग मिल गई!
प्रोमो कोड
लागू करें
यह कोड मान्य नहीं है
{c} लागू हुआ
हटाएँ
साइज़
पहले साइज़ चुनें
मात्रा
स्टॉक खत्म
{n} बिके
{n}% क्लेम हुए
ब्लैक फ्राइडे
हर चीज़ पर {n}% तक छूट
अभी खरीदें
{a} से ऊपर मुफ़्त शिपिंग
घुमाएँ और कूपन जीतें
घुमाएँ
लकी स्पिन
एक स्पिन, एक कूपन। शुभकामनाएँ!
आपने {c} जीता!
आपको ये भी पसंद आ सकते हैं
डेमो स्टोर — कोई असली ऑर्डर या भुगतान नहीं
चेकआउट
ईमेल
पूरा नाम
पता
शहर
पिन कोड
कार्ड नंबर
समाप्ति (MM/YY)
CVC
डेमो कार्ड भरें
अस्वीकृत कार्ड देखने के लिए 4000 0000 0000 0002 आज़माएँ
{a} चुकाएँ
प्रोसेस हो रहा है…
यह ज़रूरी है
सही ईमेल डालें
सही पिन कोड डालें
कार्ड नंबर गलत है
आगे की तारीख डालें (MM/YY)
CVC में 3 या 4 अंक होने चाहिए
कार्ड अस्वीकृत (नकली)। दूसरा कार्ड आज़माएँ।
ऑर्डर हो गया!
ऑर्डर {n}
खरीदारी जारी रखें
वापस
बंद करें
भाषा
मुद्रा
विशलिस्ट में जोड़ें
3–7 दिन में रवाना (डेमो)
{a} से कम`,
`राइनस्टोन क्रॉस चेक फ़्लैनल शर्ट
कलर स्क्रीन स्मार्टवॉच
एयर फ्रायर
आयनिक हेयर ड्रायर
टैक्टिकल हाइकिंग बैकपैक
दो-रंग मग
एविएटर धूप चश्मा
LED हेडलैम्प
ड्रॉइंग टैबलेट
वीकेंडर डफ़ल बैग
साइकिल हेलमेट
गोल्ड मेश घड़ी
बाँस ढक्कन वाला काँच जार
हाइकिंग बूट
साइकिल कंप्यूटर
स्की गॉगल्स
स्वेड लोफ़र
वॉटरप्रूफ़ ड्राई बैग
स्नोबोर्ड
नमक-मिर्च ग्राइंडर
मज़बूत स्पोर्ट्स घड़ी
धातु का कैंडल होल्डर
गर्म हुड वाली जैकेट
पॉकेट कम्पास`, 'फ़ैशन|टेक|घर|आउटडोर|बैग',
`शानदार कीमत पर नए स्टाइल।
काम के स्मार्ट गैजेट।
हर कमरे के लिए छोटा अपग्रेड।
अगले रोमांच का सामान।
सब कुछ ले चलें, बेफ़िक्र।`);

addLang('ar', 'العربية', 'ar-DZ', `ابحث عن أي شيء
الكل
عروض خاطفة
ينتهي خلال
الأكثر رواجاً
وصل حديثاً
السعر ↑
السعر ↓
الأعلى تقييماً
المنتجات: {n}
لا توجد نتائج. جرّب كلمة أخرى.
أضف إلى السلة
أُضيف إلى السلة
حُفظ في المفضلة
أُزيل من المفضلة
السلة
المفضلة
المتجر
سلتك فارغة
لا يوجد شيء محفوظ بعد
المجموع الفرعي
الخصم
التوصيل
مجاني
الإجمالي
أضف {a} للحصول على توصيل مجاني
حصلت على توصيل مجاني!
رمز التخفيض
تطبيق
الرمز غير صالح
تم تطبيق {c}
حذف
المقاس
اختر المقاس أولاً
الكمية
نفدت الكمية
بيع {n}
حُجز {n}%
الجمعة السوداء
خصم يصل إلى {n}% على كل شيء
تسوّق الآن
توصيل مجاني فوق {a}
أدِر العجلة واربح قسيمة
أدِر
عجلة الحظ
دورة واحدة وقسيمة واحدة. حظاً موفقاً!
ربحت {c}!
قد يعجبك أيضاً
متجر تجريبي — لا طلبات ولا مدفوعات حقيقية
إتمام الشراء
البريد الإلكتروني
الاسم الكامل
العنوان
المدينة
الرمز البريدي
رقم البطاقة
تاريخ الانتهاء (شهر/سنة)
رمز التحقق
استخدم بطاقة تجريبية
جرّب 4000 0000 0000 0002 لمحاكاة رفض البطاقة
ادفع {a}
جارٍ المعالجة…
هذا الحقل مطلوب
أدخل بريداً صحيحاً
أدخل رمزاً بريدياً صحيحاً
رقم البطاقة غير صالح
أدخل تاريخاً مستقبلياً (شهر/سنة)
رمز التحقق من 3 أو 4 أرقام
رُفضت البطاقة (محاكاة). جرّب بطاقة أخرى.
تم الطلب!
الطلب {n}
واصل التسوق
رجوع
إغلاق
اللغة
العملة
أضف إلى المفضلة
يُشحن خلال 3–7 أيام (تجريبي)
أقل من {a}`,
`قميص فلانيل مربعات بصلبان لامعة
ساعة ذكية بشاشة ملونة
قلاية هوائية
مجفف شعر أيوني
حقيبة ظهر تكتيكية للتنزه
كوب بلونين
نظارة شمسية طيار
مصباح رأس LED
لوح رسم رقمي
حقيبة سفر قصيرة
خوذة دراجة
ساعة بسوار شبكي ذهبي
برطمان زجاجي بغطاء خيزران
حذاء تنزه
عداد دراجة
نظارة تزلج
حذاء لوفر من الشمواه
حقيبة جافة مقاومة للماء
لوح تزلج على الثلج
مطحنتا ملح وفلفل
ساعة رياضية متينة
حامل شموع معدني
سترة مبطنة بقلنسوة
بوصلة جيب`, 'أزياء|إلكترونيات|المنزل|الهواء الطلق|حقائب',
`إطلالات جديدة بأسعار مذهلة.
أجهزة ذكية تستحق ثمنها.
تحسينات صغيرة لكل غرفة.
عُدّة لمغامرتك القادمة.
احمل كل شيء بلا عناء.`);

addLang('es', 'Español', 'es-ES', `Busca lo que sea
Todo
Ofertas flash
Termina en
Populares
Novedades
Precio ↑
Precio ↓
Mejor valorados
Artículos: {n}
Sin resultados. Prueba otra palabra.
Añadir al carrito
Añadido al carrito
Guardado en favoritos
Quitado de favoritos
Carrito
Favoritos
Tienda
Tu carrito está vacío
Aún no has guardado nada
Subtotal
Descuento
Envío
GRATIS
Total
Añade {a} para tener envío gratis
¡Envío gratis conseguido!
Código promocional
Aplicar
Ese código no es válido
{c} aplicado
Quitar
Talla
Elige una talla primero
Cantidad
No queda stock
{n} vendidos
{n}% reclamado
BLACK FRIDAY
Hasta {n}% de descuento en todo
Comprar ya
Envío gratis desde {a}
Gira y gana cupones
Girar
Ruleta de la suerte
Un giro, un cupón. ¡Suerte!
¡Ganaste {c}!
También te puede gustar
Tienda demo: sin pedidos ni pagos reales
Finalizar compra
Correo
Nombre completo
Dirección
Ciudad
Código postal
Número de tarjeta
Caducidad (MM/AA)
CVC
Usar tarjeta demo
Prueba 4000 0000 0000 0002 para ver un rechazo
Pagar {a}
Procesando…
Campo obligatorio
Introduce un correo válido
Introduce un código postal válido
Número de tarjeta no válido
Introduce una fecha futura (MM/AA)
El CVC tiene 3 o 4 cifras
Tarjeta rechazada (simulado). Prueba otra.
¡Pedido realizado!
Pedido {n}
Seguir comprando
Atrás
Cerrar
Idioma
Moneda
Guardar en favoritos
Se envía en 3–7 días (demo)
Menos de {a}`,
`Franela de cuadros con cruces y strass
Smartwatch con pantalla a color
Freidora de aire
Secador iónico
Mochila táctica de senderismo
Taza bicolor
Gafas de sol aviador
Linterna frontal LED
Tableta de dibujo
Bolsa de fin de semana
Casco de bici
Reloj de malla dorado
Tarro de vidrio con tapa de bambú
Botas de senderismo
Ciclocomputador
Gafas de esquí
Mocasines de ante
Bolsa estanca
Tabla de snowboard
Molinillos de sal y pimienta
Reloj deportivo resistente
Portavelas metálico
Chaqueta acolchada con capucha
Brújula de bolsillo`, 'Moda|Tecnología|Hogar|Aire libre|Bolsos',
`Looks nuevos a precios locos.
Gadgets listos que valen la pena.
Pequeñas mejoras para cada rincón.
Equipo para la próxima aventura.
Llévalo todo sin estrés.`);

addLang('fr', 'Français', 'fr-FR', `Cherchez n’importe quoi
Tout
Ventes flash
Fin dans
Populaires
Nouveautés
Prix ↑
Prix ↓
Mieux notés
Articles : {n}
Aucun résultat. Essayez un autre mot.
Ajouter au panier
Ajouté au panier
Ajouté aux favoris
Retiré des favoris
Panier
Favoris
Boutique
Votre panier est vide
Aucun favori pour l’instant
Sous-total
Remise
Livraison
GRATUIT
Total
Plus que {a} pour la livraison offerte
Livraison offerte débloquée !
Code promo
Appliquer
Code non valide
{c} appliqué
Retirer
Taille
Choisissez d’abord une taille
Quantité
Stock épuisé
{n} vendus
{n}% réservés
BLACK FRIDAY
Jusqu’à {n}% de remise sur tout
J’en profite
Livraison offerte dès {a}
Tournez et gagnez des coupons
Tourner
Roue de la chance
Un tour, un coupon. Bonne chance !
Vous gagnez {c} !
Vous aimerez aussi
Boutique démo — aucune commande ni paiement réel
Commander
E-mail
Nom complet
Adresse
Ville
Code postal
Numéro de carte
Expiration (MM/AA)
CVC
Carte de démo
Essayez 4000 0000 0000 0002 pour un refus
Payer {a}
Traitement…
Champ obligatoire
E-mail non valide
Code postal non valide
Numéro de carte non valide
Saisissez une date future (MM/AA)
Le CVC compte 3 ou 4 chiffres
Carte refusée (simulation). Essayez-en une autre.
Commande validée !
Commande {n}
Continuer mes achats
Retour
Fermer
Langue
Devise
Ajouter aux favoris
Expédié sous 3–7 jours (démo)
Moins de {a}`,
`Chemise flanelle à carreaux et croix strass
Montre connectée écran couleur
Friteuse à air
Sèche-cheveux ionique
Sac à dos tactique
Mug bicolore
Lunettes aviateur
Lampe frontale LED
Tablette graphique
Sac week-end
Casque vélo
Montre maille dorée
Bocal en verre couvercle bambou
Chaussures de randonnée
Compteur vélo
Masque de ski
Mocassins en daim
Sac étanche
Snowboard
Moulins sel et poivre
Montre sport robuste
Bougeoir en métal
Doudoune à capuche
Boussole de poche`, 'Mode|High-tech|Maison|Plein air|Sacs',
`Nouveaux looks à prix fous.
Des gadgets vraiment utiles.
De petits plus pour chaque pièce.
L’équipement pour la prochaine aventure.
Emportez tout, sans stress.`);

addLang('de', 'Deutsch', 'de-DE', `Alles durchsuchen
Alle
Blitzangebote
Endet in
Beliebt
Neu
Preis ↑
Preis ↓
Top bewertet
Artikel: {n}
Nichts gefunden. Versuch ein anderes Wort.
In den Warenkorb
Zum Warenkorb hinzugefügt
Auf die Merkliste gesetzt
Von der Merkliste entfernt
Warenkorb
Merkliste
Shop
Dein Warenkorb ist leer
Noch nichts gemerkt
Zwischensumme
Rabatt
Versand
GRATIS
Gesamt
Noch {a} bis zum Gratisversand
Gratisversand freigeschaltet!
Aktionscode
Einlösen
Code ungültig
{c} eingelöst
Entfernen
Größe
Bitte zuerst Größe wählen
Menge
Kein Bestand mehr
{n} verkauft
{n}% vergriffen
BLACK FRIDAY
Bis zu {n}% Rabatt auf alles
Jetzt shoppen
Gratisversand ab {a}
Drehen und Coupons gewinnen
Drehen
Glücksrad
Ein Dreh, ein Coupon. Viel Glück!
Du hast {c} gewonnen!
Das könnte dir gefallen
Demo-Shop — keine echten Bestellungen oder Zahlungen
Zur Kasse
E-Mail
Vollständiger Name
Adresse
Stadt
Postleitzahl
Kartennummer
Gültig bis (MM/JJ)
CVC
Demokarte verwenden
4000 0000 0000 0002 zeigt eine Ablehnung
{a} bezahlen
Wird verarbeitet…
Pflichtfeld
Gültige E-Mail eingeben
Gültige Postleitzahl eingeben
Kartennummer ungültig
Zukünftiges Datum eingeben (MM/JJ)
CVC hat 3 oder 4 Ziffern
Karte abgelehnt (simuliert). Andere Karte testen.
Bestellung aufgegeben!
Bestellung {n}
Weiter shoppen
Zurück
Schließen
Sprache
Währung
Auf die Merkliste
Versand in 3–7 Tagen (Demo)
Unter {a}`,
`Karo-Flanellhemd mit Strass-Kreuzen
Smartwatch mit Farbdisplay
Heißluftfritteuse
Ionen-Haartrockner
Taktischer Wanderrucksack
Zweifarbiger Becher
Pilotensonnenbrille
LED-Stirnlampe
Zeichentablett
Weekender-Reisetasche
Fahrradhelm
Goldene Mesh-Uhr
Vorratsglas mit Bambusdeckel
Wanderstiefel
Fahrradcomputer
Skibrille
Wildleder-Loafer
Wasserdichter Packsack
Snowboard
Salz- und Pfeffermühlen
Robuste Sportuhr
Kerzenhalter aus Metall
Gefütterte Kapuzenjacke
Taschenkompass`, 'Mode|Technik|Wohnen|Outdoor|Taschen',
`Neue Looks zu verrückten Preisen.
Clevere Gadgets, die sich lohnen.
Kleine Upgrades für jeden Raum.
Ausrüstung fürs nächste Abenteuer.
Alles dabei, ganz entspannt.`);

addLang('pt', 'Português', 'pt-BR', `Pesquise qualquer coisa
Tudo
Ofertas relâmpago
Termina em
Em alta
Novidades
Preço ↑
Preço ↓
Mais bem avaliados
Itens: {n}
Nada encontrado. Tente outra palavra.
Adicionar ao carrinho
Adicionado ao carrinho
Salvo nos favoritos
Removido dos favoritos
Carrinho
Favoritos
Loja
Seu carrinho está vazio
Nada salvo ainda
Subtotal
Desconto
Frete
GRÁTIS
Total
Faltam {a} para frete grátis
Frete grátis liberado!
Cupom
Aplicar
Cupom inválido
{c} aplicado
Remover
Tamanho
Escolha um tamanho primeiro
Quantidade
Sem estoque
{n} vendidos
{n}% resgatado
BLACK FRIDAY
Até {n}% de desconto em tudo
Comprar agora
Frete grátis acima de {a}
Gire e ganhe cupons
Girar
Roleta da sorte
Um giro, um cupom. Boa sorte!
Você ganhou {c}!
Você também pode gostar
Loja demo — sem pedidos ou pagamentos reais
Finalizar compra
E-mail
Nome completo
Endereço
Cidade
CEP
Número do cartão
Validade (MM/AA)
CVC
Usar cartão demo
Use 4000 0000 0000 0002 para ver uma recusa
Pagar {a}
Processando…
Campo obrigatório
Digite um e-mail válido
Digite um CEP válido
Número de cartão inválido
Digite uma data futura (MM/AA)
O CVC tem 3 ou 4 dígitos
Cartão recusado (simulado). Tente outro.
Pedido feito!
Pedido {n}
Continuar comprando
Voltar
Fechar
Idioma
Moeda
Salvar nos favoritos
Envio em 3–7 dias (demo)
Abaixo de {a}`,
`Camisa de flanela xadrez com cruzes de strass
Smartwatch de tela colorida
Fritadeira sem óleo
Secador iônico
Mochila tática de trilha
Caneca bicolor
Óculos de sol aviador
Lanterna de cabeça LED
Mesa digitalizadora
Bolsa de fim de semana
Capacete de bike
Relógio dourado de malha
Pote de vidro com tampa de bambu
Bota de trilha
Ciclocomputador
Óculos de esqui
Mocassim de camurça
Saco estanque
Snowboard
Moedores de sal e pimenta
Relógio esportivo resistente
Castiçal de metal
Jaqueta acolchoada com capuz
Bússola de bolso`, 'Moda|Tecnologia|Casa|Aventura|Bolsas',
`Looks novos a preços incríveis.
Gadgets espertos que valem a pena.
Pequenos upgrades para cada cômodo.
Equipamento para a próxima aventura.
Leve tudo sem estresse.`);

/* ============================================================
   ACCESSORS & FORMATTERS (English fallback)
   ============================================================ */
let lang = CONFIG.defaultLang;
let currency = CONFIG.defaultCurrency;
const pick = (get) => get(LANGS[lang]) ?? get(LANGS.en);
const t = (key, vars = {}) => (pick((l) => l.ui[key]) ?? '').replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
const pname = (p) => pick((l) => l.names[p.i]);
const cname = (c) => pick((l) => l.cats[CATS.indexOf(c)]);
const blurb = (c) => pick((l) => l.blurbs[CATS.indexOf(c)]);
const num = (n, o) => new Intl.NumberFormat(LANGS[lang].locale, o).format(n);
/** Takes a USD amount, shows it in the chosen currency. */
const money = (usd) => num(usd * CONFIG.currencies[currency], { style: 'currency', currency, maximumFractionDigits: currency === 'DZD' ? 0 : 2, minimumFractionDigits: currency === 'DZD' ? 0 : 2 });
