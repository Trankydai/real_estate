// Firebase Configuration - Consolidated Config File
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, doc, getDoc, updateDoc, deleteDoc, query, where } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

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
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

function normalizeUserProfile(userData = {}, fallback = {}) {
  const mergedUser = {
    ...fallback,
    ...userData,
  };

  const isAdminEmail = String(mergedUser.email || "").toLowerCase() === "admin@gmail.com";
  const isAdmin = mergedUser.isAdmin === true || mergedUser.role === "admin" || isAdminEmail;

  return {
    ...mergedUser,
    isAdmin,
    verifyStatus: isAdmin ? "approved" : (mergedUser.verifyStatus || "pending"),
  };
}

export function isAdminUser(userData = {}) {
  const isAdminEmail = String(userData.email || "").toLowerCase() === "admin@gmail.com";
  return userData.isAdmin === true || userData.role === "admin" || isAdminEmail;
}

// ============ AUTHENTICATION ============

/**
 * Đăng ký tài khoản mới
 */
export async function registerUser(email, password, fullname, avatar = "") {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    const userData = normalizeUserProfile({
      uid: user.uid,
      email: email,
      fullname: fullname,
      avatar: avatar,
      isAdmin: false,
      verifyStatus: "pending",
    });
    
    // Lưu thông tin người dùng vào Firestore
    await addDoc(collection(db, "users"), {
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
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
    
    // Lấy thông tin từ Firestore
    const q = query(collection(db, "users"), where("uid", "==", user.uid));
    const querySnapshot = await getDocs(q);
    let userData = normalizeUserProfile({ uid: user.uid, email: user.email });
    
    querySnapshot.forEach((doc) => {
      userData = normalizeUserProfile(doc.data(), { uid: user.uid, email: user.email });
    });
    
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
    
    // Kiểm tra xem user đã tồn tại trong Firestore chưa
    const q = query(collection(db, "users"), where("uid", "==", user.uid));
    const querySnapshot = await getDocs(q);
    
    let userData = normalizeUserProfile({
      uid: user.uid,
      email: user.email,
      fullname: user.displayName || "",
      avatar: user.photoURL || "",
      isAdmin: false,
      verifyStatus: "pending",
    });
    
    // Nếu user mới, thêm vào Firestore
    if (querySnapshot.empty) {
      await addDoc(collection(db, "users"), {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    } else {
      // Cập nhật thông tin nếu user đã tồn tại
      querySnapshot.forEach((doc) => {
        userData = normalizeUserProfile(doc.data(), userData);
      });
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

// ============ FILE STORAGE ============

/**
 * Tải ảnh lên Storage
 */
export async function uploadImage(file, folderName = "posts") {
  try {
    const timestamp = Date.now();
    const fileName = `${folderName}/${timestamp}_${file.name}`;
    const storageRef = ref(storage, fileName);
    
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return { success: true, url: downloadURL };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Xóa ảnh khỏi Storage
 */
export async function deleteImage(imageUrl) {
  try {
    // Chuyển URL thành path
    const decodedUrl = decodeURIComponent(imageUrl);
    const startIndex = decodedUrl.indexOf("/o/") + 3;
    const endIndex = decodedUrl.indexOf("?");
    const filePath = decodedUrl.substring(startIndex, endIndex);
    
    const imageRef = ref(storage, filePath);
    await deleteObject(imageRef);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
