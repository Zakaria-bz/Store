import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { app } from "./firebase.js"; // firebase.js يجب أن يصدر app

const auth = getAuth(app);

const loginBtn = document.getElementById("login-btn");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const errorMsg = document.getElementById("error-msg");

loginBtn.addEventListener("click", async () => {
    const email = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        if (email === "admin@example.com") {
            window.location.href = "dashboard.html";
        } else {
            errorMsg.textContent = "غير مصرح بالدخول";
        }
    } catch (error) {
        errorMsg.textContent = "اسم المستخدم أو كلمة المرور خاطئة";
        console.error(error);
    }
});
