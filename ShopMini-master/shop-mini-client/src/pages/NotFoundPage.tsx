import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <section className="container page-message">
      <h1>404 – Không tìm thấy trang</h1>
      <p>Đường dẫn bạn truy cập không tồn tại.</p>
      <Link className="btn page-action-link" to="/">
        Về trang chủ
      </Link>
    </section>
  );
}
