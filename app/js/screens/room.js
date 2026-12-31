import { go, back } from '../nav.js';
import { icon, esc, num, avatar, toast, sheet, giftFx, coinRain, coins, vibrate, giftIcon } from '../ui.js';
import { Api } from '../api.js';

/* RoomFrameActivity → AudioRoomDetailFragment / VideoRoomMasterDetailFragment */
let currentRoom = null;

function seatHtml(seat, idx) {
  const boss = idx === 0;
  if (!seat) {
    return `<button class="seat ${boss ? 'boss' : ''}" data-seat="${idx}">
      <div class="seat-av seat-empty">${icon('plus')}<span class="seat-idx">${idx}</span></div>
      <span class="seat-name">${boss ? 'المضيف' : 'مقعد ' + idx}</span>
    </button>`;
  }
  return `<button class="seat ${boss ? 'boss' : ''} ${seat.speaking ? 'speaking' : ''}" data-seat="${idx}" data-uid="${seat.uid}">
    ${boss ? `<span class="seat-crown">${icon('crown')}</span>` : ''}
    <div class="seat-av">${avatar(seat, { size: 56, vip: seat.vipGrade >= 5 })}<span class="seat-idx">${idx}</span></div>
    ${seat.muted ? `<span class="seat-mute">${icon('mic-off')}</span>` : ''}
    <span class="seat-name">${esc(seat.nick)}</span>
  </button>`;
}

function msgHtml(m) {
  if (m.type === 'enter') return `<div class="msg enter">${icon('plus')} ${esc(m.nick)} دخل الغرفة</div>`;
  if (m.type === 'mic') return `<div class="msg mic">${icon('mic')} ${esc(m.nick)} ${esc(m.text)}</div>`;
  if (m.type === 'gift') {
    return `<div class="msg gift">${icon(giftIcon(m.giftId || 1))} ${esc(m.nick)} أرسل ${esc(m.gift || m.text)}</div>`;
  }
  if (m.type === 'sys') return `<div class="msg sys">${esc(m.text)}</div>`;
  return `<div class="msg"><span class="nm ${m.vipGrade >= 5 ? 'vip' : ''}">${esc(m.nick)}:</span>${esc(m.text)}</div>`;
}

function chatHtml(list) {
  return list.map(msgHtml).join('');
}

function giftSheet(room, onSent) {
  let gifts = [];
  let tabs = [];
  let activeTab = 'all';
  let selected = null;
  let qty = 1;

  const s = sheet({
    title: 'الهدايا',
    body: `
      <div class="gift-tabs" data-gtabs></div>
      <div class="gift-grid" data-grid></div>
    `,
    footer: `
      <div class="balance"><b data-bal>${icon('coin')} —</b><span>كونيزات</span></div>
      <div class="qty">${[1, 10, 66, 520, 1314].map((n) => `<button data-qty="${n}" class="${n === 1 ? 'on' : ''}">${n}</button>`).join('')}</div>
      <button class="btn btn-pink" style="height:38px;padding:0 18px" data-send>إرسال</button>
    `,
    onMount(wrap) {
      const grid = wrap.querySelector('[data-grid]');
      const tabsEl = wrap.querySelector('[data-gtabs]');
      const balEl = wrap.querySelector('[data-bal]');
      const sendBtn = wrap.querySelector('[data-send]');

      const renderGrid = () => {
        const list = activeTab === 'all' ? gifts : gifts.filter((g) => g.type === activeTab);
        grid.innerHTML = list.map((g) => `
          <button class="gift ${selected?.id === g.id ? 'on' : ''}" data-gift="${g.id}">
            <span class="gi">${icon(giftIcon(g.id))}</span>
            <span class="nm">${esc(g.name)}</span>
            <span class="pr">${icon('coin')}${coins(g.price)}</span>
          </button>`).join('') || '<div class="empty">لا توجد هدايا مماثلة حاليا~ &gt;_&lt;</div>';
        grid.querySelectorAll('[data-gift]').forEach((b) => b.addEventListener('click', () => {
          selected = gifts.find((g) => String(g.id) === b.dataset.gift);
          renderGrid();
          updateSend();
        }));
      };

      const updateSend = () => {
        if (!selected) { sendBtn.textContent = 'إرسال'; return; }
        sendBtn.textContent = `إرسال · ${coins(selected.price * qty)}`;
      };

      (async () => {
        try {
          const data = await Api.gifts();
          gifts = data.gifts;
          tabs = data.tabs;
          balEl.innerHTML = `${icon('coin')} ${coins(data.wallet.gold)}`;
          tabsEl.innerHTML = tabs.map((t) => `
            <button class="gtab ${t.id === activeTab ? 'on' : ''}" data-gtab="${t.id}">${esc(t.name)}</button>`).join('');
          tabsEl.querySelectorAll('[data-gtab]').forEach((b) => b.addEventListener('click', () => {
            activeTab = b.dataset.gtab;
            tabsEl.querySelectorAll('[data-gtab]').forEach((x) => x.classList.toggle('on', x === b));
            renderGrid();
          }));
          selected = gifts[0];
          renderGrid();
          updateSend();
        } catch (e) { toast(e.message); }
      })();

      wrap.querySelectorAll('[data-qty]').forEach((b) => b.addEventListener('click', () => {
        qty = Number(b.dataset.qty);
        wrap.querySelectorAll('[data-qty]').forEach((x) => x.classList.toggle('on', x === b));
        updateSend();
      }));

      sendBtn.addEventListener('click', async () => {
        if (!selected) return;
        try {
          const res = await Api.sendGift(room.id, selected.id, qty);
          balEl.innerHTML = `${icon('coin')} ${coins(res.wallet.gold)}`;
          giftFx(icon(giftIcon(selected.id)), `${res.num} × ${selected.name}`);
          vibrate(16);
          onSent?.(res);
          s.close();
        } catch (e) { toast(e.message); }
      });
    }
  });
}

function roomFunctions(room) {
  const items = [
    ['🎁', 'الهدايا', 'gift'],
    ['🎲', 'روليت', 'roulette'],
    ['⚔️', 'PK', 'pk'],
    ['🧧', 'كيس الحظ', 'lucky'],
    ['🎵', 'الموسيقى', 'music'],
    ['🖼️', 'الخلفية', 'bg'],
    ['🛡️', 'الإدارة', 'managers'],
    ['⚙️', 'إعدادات الغرفة', 'settings']
  ];
  sheet({
    title: 'أدوات الغرفة',
    body: `
      <div style="padding:6px 12px 16px">
        <div class="section-title" style="margin:6px 4px">أدوات ترفيهية</div>
        <div class="menu-grid" style="padding:0">
          ${items.slice(0, 4).map(([em, label, act]) => `
            <button class="menu-item" data-fn="${act}"><span class="icbox" style="font-size:21px">${em}</span><span>${label}</span></button>`).join('')}
        </div>
        <div class="section-title" style="margin:16px 4px 6px">أدوات أساسية</div>
        <div class="menu-grid" style="padding:0">
          ${items.slice(4).map(([em, label, act]) => `
            <button class="menu-item" data-fn="${act}"><span class="icbox" style="font-size:21px">${em}</span><span>${label}</span></button>`).join('')}
        </div>
      </div>`,
    onMount(wrap, close) {
      wrap.querySelectorAll('[data-fn]').forEach((b) => b.addEventListener('click', () => {
        const fn = b.dataset.fn;
        close();
        if (fn === 'gift') document.querySelector('[data-gift-open]')?.click();
        else if (fn === 'lucky') document.querySelector('[data-lucky]')?.click();
        else if (fn === 'settings') go('settings', { mode: 'room', room });
        else if (fn === 'bg') toast('اختر ثيم الغرفة من المعرض');
        else if (fn === 'managers') toast('قائمة المشرفين والمحظورين');
        else if (fn === 'pk') toast('جارٍ البحث عن خصم…');
        else if (fn === 'roulette') toast('الروليت: يمكن للمالك أو المشرف فقط');
        else if (fn === 'music') toast('مشغل الموسيقى داخل الغرفة');
      }));
    }
  });
}

export default {
  html(params) {
    const room = currentRoom;
    if (!room) return `<div class="page"><div class="topbar"><button class="icon-btn" data-back>${icon('back')}</button><h1>الغرفة</h1></div><div class="empty">جارٍ التحميل…</div></div>`;

    const isVideo = room.type !== 3;
    const host = room.seats[0];

    const top = `
      <div class="room-top">
        <button class="icon-btn" data-back>${icon('back')}</button>
        <button class="room-host" data-host>
          ${avatar(host || { nick: room.nick }, { size: 36, vip: room.vipGrade >= 5 })}
          <span class="host-meta">
            <b>${esc(room.nick)}</b>
            <span>ID: ${esc(String(room.uid))} · ${esc(room.country.name)}</span>
          </span>
        </button>
        <span class="spacer"></span>
        <span class="online-pill">${icon('user')}${num(room.onlineNum)}</span>
        <button class="icon-btn" data-more>${icon('more')}</button>
      </div>`;

    const bottom = `
      <div class="room-bottom">
        <input class="chat-input" data-chat placeholder="تحدث…" maxlength="60">
        <button class="rb-btn" data-micbtn title="المايك">${icon('mic')}</button>
        <button class="rb-btn gift" data-gift-open title="هدية">${icon('gift')}</button>
        <button class="rb-btn" data-lucky title="كيس الحظ">${icon('dice')}</button>
      </div>`;

    if (isVideo) {
      return `
        <div class="vroom">
          <div class="vroom-cover" style="background:${room.cover}"></div>
          <div class="vroom-shade"></div>
          ${top}
          <div class="vroom-badges">
            <span class="pill live">${icon('play')} LIVE</span>
            ${room.isPkRunning ? '<span class="pill pk">PK</span>' : ''}
            <span class="pill">${icon('eye')} ${num(room.onlineNum)}</span>
          </div>
          <div class="vroom-cam">
            ${avatar(host || { nick: room.nick }, { size: 40 })}
            <span>${esc(room.nick)}</span>
          </div>
          <div class="room-stage" style="top:26%">
            <div class="rs-title">${esc(room.title)}</div>
            <div class="rs-meta">ID ${room.id} · ${esc(room.country.name)} · ${esc(room.tag)}</div>
            <div class="rs-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          </div>
          <div class="chat" id="chat">${chatHtml(currentRoom.chat)}</div>
          ${bottom}
        </div>`;
    }

    return `
      <div class="room">
        <div class="room-bg" style="background:${room.background}"></div>
        ${top}
        <div class="room-notice">${icon('star')}<span>${esc(room.notice)}</span></div>
        <div class="mic-grid" id="micGrid">
          ${room.seats.map((s, i) => seatHtml(s, i)).join('')}
        </div>
        <div class="room-extra">
          <div class="contrib">
            <span class="ct-title">${icon('crown')} المساهمة</span>
            <div class="ct-list" data-contrib></div>
          </div>
          <span class="pill gold">${icon('dice')} كيس حظ متاح</span>
        </div>
        <div class="chat" id="chat">${chatHtml(currentRoom.chat)}</div>
        ${bottom}
      </div>`;
  },

  async mount(root, params) {
    const id = params.id;

    const bindBase = () => {
      root.querySelector('[data-back]')?.addEventListener('click', () => back('home'));
      root.querySelector('[data-more]')?.addEventListener('click', () => roomFunctions(currentRoom));
      root.querySelector('[data-host]')?.addEventListener('click', () => go('profile', { uid: currentRoom.uid }));
      root.querySelector('[data-gift-open]')?.addEventListener('click', () => giftSheet(currentRoom, (res) => {
        appendMsg(res.message || { type: 'gift', nick: 'أنا', gift: 'هدية', icon: '🎁' });
        refreshBalance(res.wallet);
      }));
      root.querySelector('[data-lucky]')?.addEventListener('click', async () => {
        try {
          const res = await Api.grabLucky();
          coinRain();
          toast(`ربحت ${coins(res.win)} كونيزات 🧧`);
          appendMsg({ type: 'sys', text: `فتحت كيس حظ وربحت ${coins(res.win)} كونيزات` });
          refreshBalance(res.wallet);
        } catch (e) { toast(e.message); }
      });
      root.querySelector('[data-micbtn]')?.addEventListener('click', () => {
        const seat = currentRoom.seats.findIndex((s) => s && s.uid === 10001);
        if (seat > 0) leaveMic(seat); else toast('اضغط على مقعد فارغ للصعود');
      });
      root.querySelector('[data-chat]')?.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const v = e.target.value.trim();
        if (!v) return;
        appendMsg({ type: 'text', nick: 'أنا', text: v, vipGrade: 5 });
        e.target.value = '';
      });
    };

    const appendMsg = (m) => {
      const chat = root.querySelector('#chat');
      if (!chat) return;
      currentRoom.chat.push(m);
      chat.insertAdjacentHTML('beforeend', msgHtml(m));
      chat.scrollTop = chat.scrollHeight;
    };

    const refreshBalance = (wallet) => {
      if (!wallet) return;
      root.querySelectorAll('[data-balance]').forEach((el) => { el.textContent = coins(wallet.gold); });
    };

    const renderContrib = () => {
      const box = root.querySelector('[data-contrib]');
      if (!box) return;
      const top = currentRoom.seats.filter(Boolean).slice(0, 3);
      box.innerHTML = top.map((u) => `
        <span class="ct">${avatar(u, { size: 20 })}${esc(u.nick.split(' ')[0])}</span>`).join('');
    };

    const renderSeats = () => {
      const grid = root.querySelector('#micGrid');
      if (grid) grid.innerHTML = currentRoom.seats.map((s, i) => seatHtml(s, i)).join('');
      bindSeats();
      renderContrib();
    };

    const leaveMic = async (seat) => {
      try {
        const res = await Api.leaveMic(currentRoom.id, seat);
        currentRoom.seats = res.seats;
        renderSeats();
        toast('نزلت من المايك');
      } catch (e) { toast(e.message); }
    };

    const bindSeats = () => {
      root.querySelectorAll('[data-seat]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const seat = Number(btn.dataset.seat);
          const occupant = currentRoom.seats[seat];
          if (occupant?.uid === 10001) return leaveMic(seat);
          if (occupant) return go('profile', { uid: occupant.uid });
          if (seat === 0) return toast('كرسي المضيف محجوز');
          try {
            const res = await Api.joinMic(currentRoom.id, seat);
            currentRoom.seats = res.seats;
            renderSeats();
            appendMsg({ type: 'mic', nick: 'أنا', text: `صعد على المايك رقم ${seat}` });
            toast('أنت الآن على المايك 🎤');
          } catch (e) { toast(e.message); }
        });
      });
    };

    if (!currentRoom || String(currentRoom.id) !== String(id)) {
      try {
        const data = await Api.room(id);
        currentRoom = data.room;
        currentRoom.chat = data.chat;
        // إعادة الرسم بالبيانات الحقيقية
        const fresh = document.createElement('div');
        fresh.className = root.className;
        fresh.dataset.route = 'room';
        fresh.innerHTML = this.html(params);
        root.replaceWith(fresh);
        return this.mount(fresh, params);
      } catch (e) {
        toast(e.message);
        return back('home');
      }
    }

    bindBase();
    bindSeats();
    renderContrib();
    const chat = root.querySelector('#chat');
    if (chat) chat.scrollTop = chat.scrollHeight;
  }
};
