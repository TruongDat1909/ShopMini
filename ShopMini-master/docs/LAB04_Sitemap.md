# LAB 4 – SITEMAP

| URL | Trang | Component |
|---|---|---|
| / | Trang chủ | HomePage |
| /category/:name | Danh mục sản phẩm | CategoryPage |
| /products/:id | Chi tiết sản phẩm | ProductDetailPage |
| /cart | Giỏ hàng | CartPage |
| /about | Giới thiệu | AboutPage |
| * | Không tìm thấy | NotFoundPage |

Tất cả các trang sử dụng chung Layout gồm Header ở trên, nội dung trang ở giữa và Footer ở dưới.

```mermaid
flowchart TD
    Layout["Layout chung"] --> Header["Header"]
    Layout --> Content["Nội dung trang"]
    Layout --> Footer["Footer"]

    Content --> Home["/ — Trang chủ<br/>HomePage"]
    Content --> Category["/category/:name — Danh mục sản phẩm<br/>CategoryPage"]
    Content --> Product["/products/:id — Chi tiết sản phẩm<br/>ProductDetailPage"]
    Content --> Cart["/cart — Giỏ hàng<br/>CartPage"]
    Content --> About["/about — Giới thiệu<br/>AboutPage"]
    Content --> NotFound["* — Không tìm thấy<br/>NotFoundPage"]
```
