export const product = {
  id: 'hoodie-01', name: 'Áo hoodie nỉ unisex form rộng', price: 129000,
  shop: 'Shop minh họa · Thời trang sinh viên', shipping: 14000,
  vouchers: {shop: 10000, platform: 15000},
  metrics: [{name: 'Đúng mô tả', value: '92%', percent: 92}, {name: 'Chất lượng', value: '4,5/5', percent: 90}, {name: 'Giao hàng', value: '4,7/5', percent: 94}]
};
export const reviews = [
  {id: 'r1', author: 'Người mua A', rating: 5, text: 'Áo đúng như hình, vải dày, mặc ấm.', hasPhoto: true, matchesDescription: true, hasVideo: false},
  {id: 'r2', author: 'Người mua B', rating: 4, text: 'Màu hơi đậm hơn ảnh nhưng ổn.', hasPhoto: true, matchesDescription: false, hasVideo: false},
  {id: 'r3', author: 'Người mua C', rating: 5, text: 'Form rộng thoải mái. Mục video chỉ minh họa bộ lọc, chưa có tệp video.', hasPhoto: false, matchesDescription: true, hasVideo: true}
];
export const policy = {
  title: 'Điều kiện hoàn trả minh họa',
  conditions: ['Sản phẩm nhận được khác mô tả hoặc có lỗi.', 'Chuẩn bị ảnh thể hiện vấn đề và thông tin đơn hàng.', 'Gửi yêu cầu trong thời hạn áp dụng cho từng sản phẩm.', 'Việc hoàn tiền phụ thuộc vào kết quả xác nhận yêu cầu.'],
  note: 'Bản mẫu không xác lập thời hạn hay chính sách thực tế của Shopee.',
  steps: [{title: 'Chụp ảnh sản phẩm nhận được', text: 'Ghi lại lỗi hoặc điểm khác mô tả.'}, {title: 'Gửi yêu cầu trong ứng dụng', text: 'Chọn lý do và đính kèm ảnh.'}, {title: 'Nhận hoàn tiền', text: 'Sau khi yêu cầu được xác nhận.'}]
};
export function getQuote({quantity = 1, shopVoucher = true, platformVoucher = true} = {}) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new Error('Số lượng phải là số nguyên từ 1 đến 99.');
  if (typeof shopVoucher !== 'boolean' || typeof platformVoucher !== 'boolean') throw new Error('Trạng thái voucher phải là true hoặc false.');
  const subtotal = product.price * quantity;
  const discounts = {shop: shopVoucher ? product.vouchers.shop : 0, platform: platformVoucher ? product.vouchers.platform : 0};
  return {quantity, subtotal, shipping: product.shipping, discounts, total: subtotal - discounts.shop - discounts.platform + product.shipping, demo: true};
}
