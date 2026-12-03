export default function AboutPage() {
  return (
    <section className="container page-message about-page">
      <h1>Giới thiệu Đạt Store</h1>
      <p>
        Đạt Store là website mua sắm trực tuyến mẫu, nơi khách hàng có thể xem
        sản phẩm, tìm kiếm mặt hàng phù hợp và quản lý giỏ hàng.
      </p>
      <p>
        Đây là ứng dụng mẫu được xây dựng trong môn Công nghệ lập trình hiện
        đại.
      </p>
      <div>
        <h2>Công nghệ sử dụng</h2>
        <ul className="about-technologies">
          <li>React</li>
          <li>TypeScript</li>
          <li>Vite</li>
          <li>React Router</li>
          <li>Context API</li>
        </ul>
      </div>
    </section>
  );
}
