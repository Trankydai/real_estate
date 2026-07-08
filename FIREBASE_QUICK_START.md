# 🚀 Firebase Tích Hợp - Hướng dẫn Nhanh

## ✅ Các tệp đã được cập nhật

### Core Files
- **firebase-config.js** ← Core Firebase configuration (mới tạo)

### Authentication
- **register.html** ← Đăng ký (cập nhật)
- **login.html** ← Đăng nhập (cập nhật)
- **navbar.html** ← Thêm nút Đăng xuất
- **navbar.js** ← Thêm hỗ trợ đăng xuất Firebase

### Posts Management
- **post_sell.html** ← Upload ảnh & lưu bài bán (cập nhật)
- **post_rent.html** ← Upload ảnh & lưu bài cho thuê (cập nhật)
- **post_forum.html** ← Lưu bài forum (cập nhật)
- **forum.html** ← Hiển thị forum từ Firestore (cập nhật)

---

## 🎯 Các bước khởi động nhanh

### 1. Truy cập Firebase Console
👉 https://console.firebase.google.com/project/laughingfishstick-f2a84

### 2. Bật Firestore Database
- **Firestore Database** → **Tạo Database**
- Chọn **Bắt đầu ở chế độ thử nghiệm**
- Chọn vị trí gần nhất

### 3. Bật Authentication
- **Authentication** → **Bắt đầu**
- Chọn **Email/Password**

### 4. Cấu hình Storage
- **Storage** → **Bắt đầu**
- Chọn vị trí mặc định

### 5. Cập nhật quy tắc bảo mật
Xem file **FIREBASE_SETUP.md** để lấy quy tắc chính xác

---

## 📱 Test nhanh

### Đăng ký tài khoản mới
1. Vào `register.html`
2. Nhập: Email, Tên người dùng, Mật khẩu
3. Nhấp **Đăng ký**

### Đăng nhập
1. Vào `login.html`
2. Nhập: Email, Mật khẩu
3. Nhấp **Đăng nhập** → Chuyển về `index.html`

### Đăng bài bán
1. Vào `post_type.html` → Chọn **Đăng bán**
2. Điền thông tin + Tải ảnh
3. Nhấp **Gửi bài đăng**
4. Ảnh được tải lên Firebase Storage, bài được lưu vào Firestore

### Xem forum
1. Vào `forum.html`
2. Các bài viết được tải từ Firestore
3. Nhấp **+ Đăng bài** để thêm bài forum mới

---

## 🔗 Hàm Firebase chính

```javascript
// Authentication
registerUser(email, password, fullname, avatar)
loginUser(email, password)
logoutUser()
getCurrentUser()

// Database
addPost(postData)
getAllPosts()
getPostsByType(type)      // 'sell', 'rent', 'forum'
getPostsByUserId(userId)
getPostDetail(postId)
updatePost(postId, updates)
deletePost(postId)

// Storage
uploadImage(file, folderName)
deleteImage(imageUrl)
```

---

## 🔐 Quy tắc bảo mật Firestore (tóm tắt)

```javascript
// Người dùng chỉ có thể:
✅ Đọc bài viết của tất cả mọi người
✅ Tạo bài viết mới nếu đã đăng nhập
✅ Chỉnh sửa/Xóa bài viết của chính họ
```

---

## 💾 Dữ liệu lưu trữ cục bộ

```javascript
localStorage.getItem("currentUser")  // { uid, email, fullname, avatar }
localStorage.getItem("isLoggedIn")   // "true" hoặc "false"
```

---

## ❓ Câu hỏi thường gặp

**Q: Dữ liệu của tôi có an toàn không?**  
A: Có! Firebase mã hóa tất cả dữ liệu và có xác thực hai chiều.

**Q: Tôi có thể lưu hình đại diện người dùng không?**  
A: Có! Sử dụng `uploadImage(avatarFile, "avatars")` khi đăng ký.

**Q: Làm cách nào để xóa bài viết?**  
A: Chỉ có tác giả bài viết mới có thể xóa. Sử dụng `deletePost(postId)`.

**Q: Tôi có thể tìm kiếm bài viết không?**  
A: Hiện tại chỉ có lọc theo loại. Bạn có thể thêm tính năng tìm kiếm nâng cao sau.

---

## 📖 Tài liệu đầy đủ

👉 Xem **FIREBASE_SETUP.md** trong thư mục dự án

---

**Chúc bạn thành công! 🎉**
