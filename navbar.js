// navbar.js: expose a helper that initializes the user info
// and performs a login check. This function can be called after the
// navbar HTML has been injected into the page.

async function initUser(shouldRedirect = false) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  
  if (isLoggedIn !== "true") {
    if (shouldRedirect) {
      window.location.href = "login.html";
    }
    return;
  }

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) {
    if (shouldRedirect) {
      window.location.href = "login.html";
    }
    return;
  }

  let hydratedUser = currentUser;

  try {
    const [{ db, isAdminUser }, firestore] = await Promise.all([
      import("./firebaseconfig.js"),
      import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js"),
    ]);

    const { doc, getDoc, collection, query, where, getDocs } = firestore;
    let docData = null;

    // Đọc trực tiếp theo email (ID chuẩn hoá, khớp với profile.html/admin.html)
    if (currentUser.email) {
      const docSnap = await getDoc(doc(db, "users", currentUser.email));
      if (docSnap.exists()) {
        docData = docSnap.data();
      }
    }

    // Fallback cho dữ liệu cũ (document được tạo trước khi chuẩn hoá theo email)
    if (!docData && currentUser.uid) {
      const snapshot = await getDocs(query(collection(db, "users"), where("uid", "==", currentUser.uid)));
      if (!snapshot.empty) {
        snapshot.forEach((d) => { docData = d.data(); });
      }
    }

    if (docData) {
      hydratedUser = { ...currentUser, ...docData };
    }

    if (isAdminUser(hydratedUser)) {
      hydratedUser.isAdmin = true;
      hydratedUser.verifyStatus = "approved";
    }

    localStorage.setItem("currentUser", JSON.stringify(hydratedUser));
  } catch (error) {
    console.warn("Failed to hydrate current user:", error);
  }

  const userName = document.getElementById("userName");
  const avatarBox = document.getElementById("userAvatar");
  const userBox = document.getElementById("userBox");
  const logoutBtn = document.getElementById("logoutBtn");
  const adminLink = document.getElementById("adminNavLink");
  // Lấy thêm element của nút quản lý bài đăng Admin mới tạo
  const adminManagePostsLink = document.getElementById("adminManagePostsLink");
  
  if (!userName || !avatarBox || !userBox) return;

  // Display user name
  const displayName = hydratedUser.fullname || hydratedUser.email || "User";
  userName.innerText = displayName;
  
  if (hydratedUser.avatar && hydratedUser.avatar.trim() !== "") {
    avatarBox.innerHTML = `<img src="${hydratedUser.avatar}" alt="avatar">`;
  } else {
    avatarBox.textContent = displayName.charAt(0).toUpperCase();
  }

  if (adminLink) {
    adminLink.style.display = hydratedUser.isAdmin ? "inline-flex" : "none";
  }

  // Điều khiển ẩn/hiện nút quản lý bài đăng dựa trên quyền Admin
  if (adminManagePostsLink) {
    adminManagePostsLink.style.display = hydratedUser.isAdmin ? "inline-flex" : "none";
  }

  // Profile click handler
  if (userBox && !userBox.hasAttribute("data-listener-attached")) {
    userBox.addEventListener("click", () => {
      window.location.href = "profile.html";
    });
    userBox.setAttribute("data-listener-attached", "true");
  }

  // Logout handler
  if (logoutBtn && !logoutBtn.hasAttribute("data-listener-attached")) {
    logoutBtn.addEventListener("click", async () => {
      try {
        const { logoutUser } = await import("./firebaseconfig.js");
        await logoutUser();
        window.location.href = "login.html";
      } catch (e) {
        console.error("Logout failed:", e);
        // Fallback to localStorage logout
        localStorage.removeItem("currentUser");
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("user");
        window.location.href = "login.html";
      }
    });
    logoutBtn.setAttribute("data-listener-attached", "true");
  }
}

// make available globally so pages can call it after loading navbar
window.initUser = initUser;
 
// loadNavbar: fetches `navbar.html`, injects it into the page, and initializes user info
function loadNavbar(containerId = "navbar-container") {
  const container = document.getElementById(containerId);
  if (!container) return Promise.resolve();

  return fetch("navbar.html")
    .then((res) => {
      if (!res.ok) throw new Error("Failed to load navbar.html");
      return res.text();
    })
    .then((html) => {
      container.innerHTML = html;
      // Auto-initialize user after navbar is injected
      try {
        initUser();
      } catch (e) {
        console.warn("initUser failed or not available:", e);
      }
      return container;
    })
    .catch((err) => {
      console.error("Failed to load navbar:", err);
      return Promise.resolve();
    });
}

window.loadNavbar = loadNavbar;

// async function initUser(shouldRedirect = false) {
//   const isLoggedIn = localStorage.getItem("isLoggedIn");
  
//   if (isLoggedIn !== "true") {
//     if (shouldRedirect) {
//       window.location.href = "login.html";
//     }
//     return;
//   }

//   const currentUser = JSON.parse(localStorage.getItem("currentUser"));
//   if (!currentUser) {
//     if (shouldRedirect) {
//       window.location.href = "login.html";
//     }
//     return;
//   }

//   let hydratedUser = currentUser;

//   try {
//     const [{ db, isAdminUser }, firestore] = await Promise.all([
//       import("./firebaseconfig.js"),
//       import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js"),
//     ]);

//     const { doc, getDoc, collection, query, where, getDocs } = firestore;
//     let docData = null;

//     // Đọc trực tiếp theo email (ID chuẩn hoá, khớp với profile.html/admin.html)
//     if (currentUser.email) {
//       const docSnap = await getDoc(doc(db, "users", currentUser.email));
//       if (docSnap.exists()) {
//         docData = docSnap.data();
//       }
//     }

//     // Fallback cho dữ liệu cũ (document được tạo trước khi chuẩn hoá theo email)
//     if (!docData && currentUser.uid) {
//       const snapshot = await getDocs(query(collection(db, "users"), where("uid", "==", currentUser.uid)));
//       if (!snapshot.empty) {
//         snapshot.forEach((d) => { docData = d.data(); });
//       }
//     }

//     if (docData) {
//       hydratedUser = { ...currentUser, ...docData };
//     }

//     if (isAdminUser(hydratedUser)) {
//       hydratedUser.isAdmin = true;
//       hydratedUser.verifyStatus = "approved";
//     }

//     localStorage.setItem("currentUser", JSON.stringify(hydratedUser));
//   } catch (error) {
//     console.warn("Failed to hydrate current user:", error);
//   }

//   const userName = document.getElementById("userName");
//   const avatarBox = document.getElementById("userAvatar");
//   const userBox = document.getElementById("userBox");
//   const logoutBtn = document.getElementById("logoutBtn");
//   const adminLink = document.getElementById("adminNavLink");
  
//   if (!userName || !avatarBox || !userBox) return;

//   // Display user name
//   const displayName = hydratedUser.fullname || hydratedUser.email || "User";
//   userName.innerText = displayName;
  
//   if (hydratedUser.avatar && hydratedUser.avatar.trim() !== "") {
//     avatarBox.innerHTML = `<img src="${hydratedUser.avatar}" alt="avatar">`;
//   } else {
//     avatarBox.textContent = displayName.charAt(0).toUpperCase();
//   }

//   if (adminLink) {
//     adminLink.style.display = hydratedUser.isAdmin ? "inline-flex" : "none";
//   }

//   // Profile click handler
//   if (userBox && !userBox.hasAttribute("data-listener-attached")) {
//     userBox.addEventListener("click", () => {
//       window.location.href = "profile.html";
//     });
//     userBox.setAttribute("data-listener-attached", "true");
//   }

//   // Logout handler
//   if (logoutBtn && !logoutBtn.hasAttribute("data-listener-attached")) {
//     logoutBtn.addEventListener("click", async () => {
//       try {
//         const { logoutUser } = await import("./firebaseconfig.js");
//         await logoutUser();
//         window.location.href = "login.html";
//       } catch (e) {
//         console.error("Logout failed:", e);
//         // Fallback to localStorage logout
//         localStorage.removeItem("currentUser");
//         localStorage.removeItem("isLoggedIn");
//         localStorage.removeItem("user");
//         window.location.href = "login.html";
//       }
//     });
//     logoutBtn.setAttribute("data-listener-attached", "true");
//   }
// }

// // make available globally so pages can call it after loading navbar
// window.initUser = initUser;
 
// // loadNavbar: fetches `navbar.html`, injects it into the page, and initializes user info
// function loadNavbar(containerId = "navbar-container") {
//   const container = document.getElementById(containerId);
//   if (!container) return Promise.resolve();

//   return fetch("navbar.html")
//     .then((res) => {
//       if (!res.ok) throw new Error("Failed to load navbar.html");
//       return res.text();
//     })
//     .then((html) => {
//       container.innerHTML = html;
//       // Auto-initialize user after navbar is injected
//       try {
//         initUser();
//       } catch (e) {
//         console.warn("initUser failed or not available:", e);
//       }
//       return container;
//     })
//     .catch((err) => {
//       console.error("Failed to load navbar:", err);
//       return Promise.resolve();
//     });
// }

// window.loadNavbar = loadNavbar;
