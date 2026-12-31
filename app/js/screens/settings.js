import { back } from '../nav.js';
import { icon, toast, sheet } from '../ui.js';

/* SettingActivity + activity_settings.xml — و RoomSettingsActivity + activity_room_setting.xml */
export default {
  html(params) {
    const isRoom = params.mode === 'room';
    return `
    <div class="page">
      <div class="topbar">
        <button class="icon-btn" data-back>${icon('back')}</button>
        <h1>${isRoom ? 'إعدادات الغرفة' : 'الإعدادات'}</h1>
        <span style="width:36px"></span>
      </div>
      <div class="scroll" style="flex:1">
        ${isRoom ? `
        <div class="list" style="margin-top:16px">
          <button class="list-row" data-edit="name">اسم الغرفة <span class="val" data-name>${params.room?.title || '—'} ${icon('back')}</span></button>
          <button class="list-row" data-edit="pwd">كلمة المرور <span class="val">${params.room?.password ? 'مقفلة' : 'بدون'} ${icon('back')}</span></button>
          <button class="list-row" data-edit="theme">الثيم <span class="val">افتراضي ${icon('back')}</span></button>
          <button class="list-row" data-edit="cover">صورة غلاف الغرفة <span class="val">${icon('back')}</span></button>
          <button class="list-row" data-edit="notice">إعلان الغرفة <span class="val">${icon('back')}</span></button>
        </div>
        <div class="section-title">الإشعارات</div>
        <div class="list">
          <div class="list-row">${icon('gift', 'ic')} إشعار الهدايا <span class="val"><i class="switch on" data-switch></i></span></div>
          <div class="list-row">${icon('msg', 'ic')} إشعار دخول الغرفة <span class="val"><i class="switch on" data-switch></i></span></div>
          <div class="list-row">${icon('star', 'ic')} تأثيرات الهدايا <span class="val"><i class="switch on" data-switch></i></span></div>
        </div>` : `
        <div class="list" style="margin-top:16px">
          <button class="list-row" data-act="lang">${icon('compass', 'ic')} اللغة <span class="val">العربية ${icon('back')}</span></button>
          <button class="list-row" data-act="account">${icon('user', 'ic')} الحساب <span class="val">${icon('back')}</span></button>
          <button class="list-row" data-act="pwd">${icon('lock', 'ic')} إعادة تعيين كلمة المرور <span class="val">${icon('back')}</span></button>
          <button class="list-row" data-act="cache">${icon('history', 'ic')} مسح الكاش <span class="val">12.4 MB</span></button>
          <button class="list-row" data-act="about">${icon('star', 'ic')} من نحن <span class="val">${icon('back')}</span></button>
          <button class="list-row" data-act="terms">${icon('bill', 'ic')} اتفاقية المستخدم <span class="val">${icon('back')}</span></button>
        </div>
        <div class="section-title">الإشعارات</div>
        <div class="list">
          <div class="list-row">${icon('msg', 'ic')} إشعارات الرسائل <span class="val"><i class="switch on" data-switch></i></span></div>
          <div class="list-row">${icon('gift', 'ic')} إشعارات الهدايا <span class="val"><i class="switch" data-switch></i></span></div>
        </div>
        <div style="padding:16px"><button class="btn btn-ghost btn-lg" style="width:100%" data-logout>تسجيل الخروج</button></div>`}
      </div>
    </div>`;
  },

  mount(root, params) {
    root.querySelector('[data-back]').addEventListener('click', () => back(params.mode === 'room' ? 'room' : 'me'));

    root.querySelectorAll('[data-switch]').forEach((s) => s.addEventListener('click', () => {
      s.classList.toggle('on');
      toast(s.classList.contains('on') ? 'تم التفعيل' : 'تم الإيقاف');
    }));

    root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
      const field = b.dataset.edit;
      const labels = { name: 'اسم الغرفة', pwd: 'كلمة المرور', theme: 'الثيم', cover: 'صورة الغلاف', notice: 'إعلان الغرفة' };
      sheet({
        title: labels[field],
        body: `<div style="padding:8px 16px 16px"><input class="chat-input" style="height:44px" data-val placeholder="اكتب هنا…"></div>`,
        footer: `<button class="btn btn-gold btn-lg" style="flex:1" data-save>حفظ</button>`,
        onMount(wrap, close) {
          wrap.querySelector('[data-save]').addEventListener('click', () => {
            const v = wrap.querySelector('[data-val]').value.trim();
            close();
            if (v) {
              const el = root.querySelector(`[data-edit="${field}"] .val`);
              if (el) el.firstChild.textContent = v + ' ';
            }
            toast('تم الحفظ');
          });
        }
      });
    }));

    root.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
      const act = b.dataset.act;
      if (act === 'cache') { toast('تم مسح الكاش (12.4 MB)'); return; }
      if (act === 'terms') {
        return sheet({
          title: 'اتفاقية المستخدم',
          body: `<div style="padding:10px 18px 22px;font-size:12px;line-height:1.9;color:var(--text-2)">
            باستخدامك تطبيق Kiyo فإنك توافق على شروط الاستخدام وسياسة الخصوصية،
            وتمنع نشر أي محتوى مخالف أو مسيء. يتم تسجيل المخالفات وإيقاف الحساب عند الحاجة.
          </div>`
        });
      }
      toast('هذه الشاشة موجودة في التطبيق الأصلي: ' + act);
    }));

    root.querySelector('[data-logout]')?.addEventListener('click', () => {
      toast('تم تسجيل الخروج');
      setTimeout(() => window.location.reload(), 700);
    });
  }
};
