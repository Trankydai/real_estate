// Firebase Configuration - Consolidated Config File
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc, query, where } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyB_ulRRtOfFsHqkcMIUE4LmZq60XgBwz0o",
  authDomain: "laughingfishstick-f2a84.firebaseapp.com",
  projectId: "laughingfishstick-f2a84",
  storageBucket: "laughingfishstick-f2a84.firebasestorage.app",
  messagingSenderId: "513057238460",
  appId: "1:513057238460:web:4342e48e60324d1495cfb9",
  measurementId: "G-TXP9NY6D4S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
export const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// ============ AUTHENTICATION ============

/**
 * Đăng ký tài khoản mới
 */
export async function registerUser(email, password, fullname, avatar = "") {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    const userData = {
      uid: user.uid,
      email: email,
      fullname: fullname,
      avatar: avatar,
      verifyStatus: "none",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // QUAN TRỌNG: dùng email làm Document ID, đồng bộ với profile.html/admin.html
    // (trước đây dùng addDoc với ID ngẫu nhiên -> tạo ra 2 document khác nhau cho
    // cùng 1 user, khiến dữ liệu duyệt CCCD không bao giờ được đọc lại đúng).
    await setDoc(doc(db, "users", email), userData);

    // Lưu vào localStorage cho offline
    localStorage.setItem("currentUser", JSON.stringify(userData));
    localStorage.setItem("isLoggedIn", "true");

    return { success: true, user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Đăng nhập
 */
export async function loginUser(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Đọc trực tiếp document theo email (ID chuẩn hoá) để luôn lấy dữ liệu mới nhất
    const userDocSnap = await getDoc(doc(db, "users", user.email));
    const userData = userDocSnap.exists()
      ? userDocSnap.data()
      : { uid: user.uid, email: user.email, verifyStatus: "none" };

    // Lưu vào localStorage
    localStorage.setItem("currentUser", JSON.stringify(userData));
    localStorage.setItem("isLoggedIn", "true");

    return { success: true, user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Đăng nhập bằng Google
 */
export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // QUAN TRỌNG: dùng email làm Document ID, đồng bộ với profile.html/admin.html
    const userDocRef = doc(db, "users", user.email);
    const userDocSnap = await getDoc(userDocRef);

    let userData;

    if (!userDocSnap.exists()) {
      // User mới -> tạo document mới với ID = email
      userData = {
        uid: user.uid,
        email: user.email,
        fullname: user.displayName || "",
        avatar: user.photoURL || "",
        verifyStatus: "none",
        createdAt: new Date(),
        updatedAt: new Date()
      };
      await setDoc(userDocRef, userData);
    } else {
      // User đã tồn tại -> lấy đúng dữ liệu mới nhất (kể cả verifyStatus đã duyệt)
      userData = userDocSnap.data();
    }

    // Lưu vào localStorage
    localStorage.setItem("currentUser", JSON.stringify(userData));
    localStorage.setItem("isLoggedIn", "true");

    return { success: true, user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Đăng xuất
 */
export async function logoutUser() {
  try {
    await signOut(auth);
    localStorage.removeItem("currentUser");
    localStorage.removeItem("isLoggedIn");
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Lấy người dùng hiện tại
 */
export function getCurrentUser() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      resolve(user);
    });
  });
}

// ============ DATABASE OPERATIONS ============

/**
 * Thêm bài đăng (bán, cho thuê, forum)
 */
export async function addPost(postData) {
  try {
    const docRef = await addDoc(collection(db, "posts"), {
      ...postData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    return { success: true, postId: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Lấy tất cả bài đăng
 */
export async function getAllPosts() {
  try {
    const querySnapshot = await getDocs(collection(db, "posts"));
    const posts = [];
    querySnapshot.forEach((doc) => {
      posts.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, posts };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Lấy bài đăng theo loại (sell, rent, forum)
 */
export async function getPostsByType(type) {
  try {
    const q = query(collection(db, "posts"), where("type", "==", type));
    const querySnapshot = await getDocs(q);
    const posts = [];
    querySnapshot.forEach((doc) => {
      posts.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, posts };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Lấy bài đăng theo User ID
 */
export async function getPostsByUserId(userId) {
  try {
    const q = query(collection(db, "posts"), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    const posts = [];
    querySnapshot.forEach((doc) => {
      posts.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, posts };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Lấy chi tiết bài đăng
 */
export async function getPostDetail(postId) {
  try {
    const docRef = doc(db, "posts", postId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { success: true, post: { id: docSnap.id, ...docSnap.data() } };
    } else {
      return { success: false, error: "Bài đăng không tồn tại" };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Cập nhật bài đăng
 */
export async function updatePost(postId, updates) {
  try {
    const docRef = doc(db, "posts", postId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: new Date()
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Xóa bài đăng
 */
export async function deletePost(postId) {
  try {
    await deleteDoc(doc(db, "posts", postId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// ============ IMAGE (lưu Base64 vào Firestore, không dùng Storage) ============

// Nén ảnh xuống tối đa maxPx pixel chiều dài/rộng, quality JPEG 0-1
function compressImageToBase64(file, maxPx = 900, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không đọc được file"));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Không load được ảnh"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxPx || height > maxPx) {
          if (width >= height) { height = Math.round(height * maxPx / width); width = maxPx; }
          else { width = Math.round(width * maxPx / height); height = maxPx; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadImage(file, _folderName = "posts") {
  try {
    const base64 = await compressImageToBase64(file);
    return { success: true, url: base64 };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Ảnh base64 lưu trong document Firestore nên không cần xóa riêng
export async function deleteImage(_imageUrl) {
  return { success: true };
}
/**
 * Kiểm tra người dùng có phải admin không
 */
export function isAdminUser(user) {
  // Bạn có thể đổi sang email admin của bạn
  return user && (user.email === "admin@gmail.com" || user.isAdmin === true); 
}