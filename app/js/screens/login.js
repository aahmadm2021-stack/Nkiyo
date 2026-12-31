import { go, reset } from '../nav.js';
import { icon, toast, sheet } from '../ui.js';
import { Api } from '../api.js';

/* activity_login_main.xml — المقاسات كما هي في الـ XML:
   tv_contact_us: 12dp, padding 10/7, mt 60dp, me 15dp, radius 16dp, #80000000
   logo 197×68dp mt 158dp · Google/Facebook: h 56dp, max 290dp, mb 24dp, أيقونة 28dp ms 14dp
   ll_or: خطان 80×1dp + OR 14sp (هوامش 20dp) mb 24dp · iv_login_phone mb 40dp
   tv_agreement_start: 10dp، هوامش 15dp، mb 48dp */
export default {
  html: () => `
    <div class="login">
      <video class="login-video" src="assets/login_welcome.mp4" autoplay muted loop playsinline></video>
      <a class="login-contact" href="#" data-contact>اتصل بنا</a>
      <img class="login-logo" src="assets/img/launch_login_logo_title.webp" alt="Kiyo">
      <div class="login-actions">
        <button class="sso google" data-sso="google"><img src="assets/img/ic_login_google.webp" alt=""><span>Google</span></button>
        <button class="sso facebook" data-sso="facebook"><img src="assets/img/ic_login_face_book.webp" alt=""><span>Facebook</span></button>
        <div class="or"><i></i><span>OR</span><i></i></div>
        <button class="phone-btn" data-phone><img src="assets/img/ic_login_phone.webp" alt="الدخول بالهاتف"></button>
        <p class="agree">بالتسجيل ، فإنك توافق على… <a href="#" data-doc>اتفاقية المستخدم</a> و<a href="#" data-doc>سياسة الخصوصية</a></p>
      </div>
    </div>`,

  mount(root) {
    const enter = (label) => {
      toast('جارٍ تسجيل الدخول عبر ' + label + '…', 900);
      setTimeout(() => reset('home'), 900);
    };

    root.querySelector('[data-sso="google"]').addEventListener('click', () => enter('Google'));
    root.querySelector('[data-sso="facebook"]').addEventListener('click', () => enter('Facebook'));
    root.querySelector('[data-contact]').addEventListener('click', (e) => {
      e.preventDefault();
      toast('الدعم: support@kiyo.app');
    });
    root.querySelectorAll('[data-doc]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      toast('يُفتح في CommonWebViewActivity');
    }));

    /* VerificationLoginAuthActivity — الهاتف + رمز OTP */
    root.querySelector('[data-phone]').addEventListener('click', () => {
      sheet({
        title: 'تسجيل الدخول بالهاتف',
        body: `
          <div style="padding:6px 16px 4px;display:grid;gap:10px">
            <label style="font-size:11px;color:var(--text-2)">رقم الهاتف</label>
            <input class="chat-input" style="height:44px" data-phone-input inputmode="tel" placeholder="أدخل رقم الهاتف">
            <div style="display:flex;gap:8px">
              <input class="chat-input" style="height:44px" data-code-input inputmode="numeric" placeholder="أدخل رمز التحقق">
              <button class="btn btn-ghost" style="height:44px;padding:0 14px" data-send-code>إرسال</button>
            </div>
            <p style="font-size:10px;color:var(--text-3);margin:0">رمز التحقق التجريبي: 1234</p>
          </div>`,
        footer: `<button class="btn btn-gold btn-lg" style="flex:1" data-login>تسجيل الدخول</button>`,
        onMount(wrap, close) {
          let sent = false;
          wrap.querySelector('[data-send-code]').addEventListener('click', () => {
            sent = true;
            toast('تم إرسال الرمز (تجريبي: 1234)');
          });
          wrap.querySelector('[data-login]').addEventListener('click', async () => {
            const phone = wrap.querySelector('[data-phone-input]').value.trim();
            const code = wrap.querySelector('[data-code-input]').value.trim();
            if (!phone) return toast('أدخل رقم الهاتف');
            if (sent && code !== '1234') return toast('رمز التحقق غير صحيح');
            try {
              await Api.login(phone);
              close();
              toast('مرحباً بك في Kiyo');
              setTimeout(() => reset('home'), 500);
            } catch (e) { toast(e.message); }
          });
        }
      });
    });
  }
};
