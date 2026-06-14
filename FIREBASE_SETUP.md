# 🔥 Hướng dẫn tích hợp Firebase

## ✅ Firebase đã được tích hợp vào dự án của bạn!

Tôi đã tích hợp Firebase vào toàn bộ ứng dụng của bạn. Dưới đây là hướng dẫn chi tiết về cách sử dụng.

---

## 📁 Cấu trúc tệp Firebase

```
firebase-config.js       ← File cấu hình Firebase chính
register.html            ← Đăng ký (sử dụng Firebase Auth)
login.html              ← Đăng nhập (sử dụng Firebase Auth)
post_sell.html          ← Đăng bán (lưu vào Firestore + upload ảnh)
post_rent.html          ← Đăng cho thuê (lưu vào Firestore + upload ảnh)
post_forum.html         ← Đăng bài forum (lưu vào Firestore)
forum.html              ← Hiển thị forum (lấy từ Firestore)
navbar.html             ← Navbar với nút Đăng xuất
navbar.js               ← Logic navbar (hỗ trợ đăng xuất Firebase)
```

---

## 🚀 Chức năng Firebase được tích hợp

### 1️⃣ **Xác thực người dùng (Authentication)**
- ✅ Đăng ký tài khoản mới
- ✅ Đăng nhập
- ✅ Đăng xuất
- ✅ Kiểm tra trạng thái đăng nhập

**Tệp liên quan:**
- `register.html` → `registerUser(email, password, fullname)`
- `login.html` → `loginUser(email, password)`
- `navbar.js` → Hỗ trợ đăng xuất

### 2️⃣ **Cơ sở dữ liệu (Firestore)**
- ✅ Lưu thông tin người dùng khi đăng ký
- ✅ Lưu bài đăng bán, cho thuê, forum
- ✅ Tìm kiếm bài đăng theo loại
- ✅ Cập nhật thích/không thích bài viết

**Tệp liên quan:**
- `post_sell.html` → `addPost(postData)`
- `post_rent.html` → `addPost(postData)`
- `post_forum.html` → `addPost(postData)`
- `forum.html` → `getPostsByType("forum")`

### 3️⃣ **Lưu trữ tệp (Storage)**
- ✅ Tải ảnh lên Cloud Storage
- ✅ Xóa ảnh khỏi Cloud Storage
- ✅ Lấy URL tải xuống an toàn

**Tệp liên quan:**
- `post_sell.html` → `uploadImage(file, "posts/sell")`
- `post_rent.html` → `uploadImage(file, "posts/rent")`

---

## 🔧 Cấu hình Firebase Console

### Bước 1: Bật Firestore Database
1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Chọn dự án của bạn: **laughingfishstick-f2a84**
3. Vào **Firestore Database** → **Tạo Database**
4. Chọn chế độ: **Bắt đầu ở chế độ thử nghiệm**
5. Chọn vị trí: **Gần nhất với bạn**
6. Nhấp **Tạo**

### Bước 2: Bật Authentication
1. Vào **Authentication** → **Bắt đầu**
2. Chọn **Email/Password** → Bật
3. Nhấp **Lưu**

### Bước 3: Cấu hình Storage
1. Vào **Storage** → **Bắt đầu**
2. Chọn vị trí mặc định
3. Để quy tắc bảo mật là **chế độ thử nghiệm** (hoặc tùy chỉnh)
4. Nhấp **Xong**

### Bước 4: Cấu hình quy tắc bảo mật Firestore

Vào **Firestore Database** → **Rules** → Thay thế bằng:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to create and read their own user documents
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Allow anyone to read posts, only authenticated users to write
    match /posts/{postId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.userId;
    }
  }
}
```

### Bước 5: Cấu hình quy tắc bảo mật Storage

Vào **Storage** → **Rules** → Thay thế bằng:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow authenticated users to upload files
    match /posts/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

---

## 📝 Hướng dẫn sử dụng API Firebase

### Đăng ký người dùng

```javascript
import { registerUser } from "./firebase-config.js";

const result = await registerUser(
  "email@example.com",
  "password123",
  "Tên người dùng"
);

if (result.success) {
  console.log("Đăng ký thành công!", result.user);
} else {
  console.log("Lỗi:", result.error);
}
```

### Đăng nhập

```javascript
import { loginUser } from "./firebase-config.js";

const result = await loginUser("email@example.com", "password123");

if (result.success) {
  console.log("Đăng nhập thành công!");
} else {
  console.log("Lỗi:", result.error);
}
```

### Đăng xuất

```javascript
import { logoutUser } from "./firebase-config.js";

await logoutUser();
// Người dùng được đăng xuất
```

### Thêm bài đăng

```javascript
import { addPost, uploadImage } from "./firebase-config.js";

// Tải ảnh lên
const imageResult = await uploadImage(fileObject, "posts/sell");

// Tạo bài đăng
const postData = {
  type: "sell",
  userId: currentUser.uid,
  title: "Nhà đất bán",
  description: "Mô tả chi tiết",
  propertyType: "Nhà",
  province: "TP.HCM",
  district: "Quận 1",
  images: [imageResult.url],
  status: "active"
};

const result = await addPost(postData);

if (result.success) {
  console.log("Bài đăng được lưu:", result.postId);
}
```

### Lấy tất cả bài đăng

```javascript
import { getAllPosts } from "./firebase-config.js";

const result = await getAllPosts();

if (result.success) {
  console.log("Tất cả bài đăng:", result.posts);
}
```

### Lấy bài đăng theo loại

```javascript
import { getPostsByType } from "./firebase-config.js";

// Lấy tất cả bài bán
const result = await getPostsByType("sell");

// Hoặc bài cho thuê
const rentResult = await getPostsByType("rent");

// Hoặc bài forum
const forumResult = await getPostsByType("forum");
```

### Lấy bài đăng của người dùng

```javascript
import { getPostsByUserId } from "./firebase-config.js";

const result = await getPostsByUserId(currentUser.uid);

if (result.success) {
  console.log("Bài đăng của tôi:", result.posts);
}
```

### Lấy chi tiết bài đăng

```javascript
import { getPostDetail } from "./firebase-config.js";

const result = await getPostDetail("postId");

if (result.success) {
  console.log("Chi tiết bài:", result.post);
}
```

### Cập nhật bài đăng

```javascript
import { updatePost } from "./firebase-config.js";

const result = await updatePost("postId", {
  title: "Tiêu đề mới",
  likes: 10,
  status: "sold"
});

if (result.success) {
  console.log("Bài đăng được cập nhật");
}
```

### Xóa bài đăng

```javascript
import { deletePost } from "./firebase-config.js";

const result = await deletePost("postId");

if (result.success) {
  console.log("Bài đăng đã xóa");
}
```

### Tải ảnh lên

```javascript
import { uploadImage } from "./firebase-config.js";

const result = await uploadImage(fileObject, "posts/sell");

if (result.success) {
  console.log("URL ảnh:", result.url);
} else {
  console.log("Lỗi tải ảnh:", result.error);
}
```

### Xóa ảnh

```javascript
import { deleteImage } from "./firebase-config.js";

const result = await deleteImage("https://...image-url");

if (result.success) {
  console.log("Ảnh đã xóa");
}
```

---

## 🔑 Biến môi trường lưu trữ cục bộ

Sau khi đăng nhập thành công, thông tin người dùng được lưu vào `localStorage`:

```javascript
// localStorage.getItem("currentUser")
{
  uid: "firebase-uid",
  email: "user@example.com",
  fullname: "Tên người dùng",
  avatar: "url-avatar"
}

// localStorage.getItem("isLoggedIn")
"true" // hoặc "false"
```

---

## ✨ Tính năng đã cập nhật

| Trang | Tính năng | Trạng thái |
|-------|----------|-----------|
| register.html | Đăng ký với Firebase Auth | ✅ |
| login.html | Đăng nhập với Firebase Auth | ✅ |
| post_sell.html | Tải ảnh lên Storage + lưu vào Firestore | ✅ |
| post_rent.html | Tải ảnh lên Storage + lưu vào Firestore | ✅ |
| post_forum.html | Lưu bài forum vào Firestore | ✅ |
| forum.html | Hiển thị bài forum từ Firestore | ✅ |
| navbar.js | Hỗ trợ đăng xuất Firebase | ✅ |
| navbar.html | Nút Đăng xuất | ✅ |

---

## 🐛 Khắc phục sự cố thường gặp

### Lỗi: "Firebase is not defined"
**Giải pháp:** Đảm bảo sử dụng `import` thay vì `require()` và sử dụng `type="module"` trong `<script>`

```html
<script type="module">
  import { loginUser } from "./firebase-config.js";
</script>
```

### Lỗi: "CORS error" khi tải ảnh
**Giải pháp:** Đảm bảo quy tắc bảo mật Storage cho phép đọc ảnh công khai

### Lỗi: "Permission denied" trong Firestore
**Giải pháp:** Kiểm tra quy tắc bảo mật Firestore và đảm bảo `request.auth != null` cho các thao tác ghi

---

## 📚 Tài liệu tham khảo

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Auth Docs](https://firebase.google.com/docs/auth)
- [Firestore Docs](https://firebase.google.com/docs/firestore)
- [Firebase Storage Docs](https://firebase.google.com/docs/storage)

---

## 💡 Tiếp theo

Bạn có thể:

1. ✅ Thêm xác thực bằng Google/Facebook
2. ✅ Tạo trang chi tiết bài đăng
3. ✅ Thêm tính năng tìm kiếm nâng cao
4. ✅ Thêm hình ảnh đại diện người dùng
5. ✅ Tạo hệ thống bình luận
6. ✅ Thêm thông báo realtime

---

**Cảm ơn bạn đã sử dụng Firebase! 🚀**
