(function () {
  const c = window.MUSTANG || {};
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null && value !== "") el.textContent = value;
  };

  set("ticketDate", c.eventDate || "چهارشنبه ۲۵ آذر");
  set("guestName", c.guestName || "آقای قیاسی");
  set("ticketCount", c.guestCount || "۴ نفر");
  set("ticketCode", c.bookingCode || "MST-001");

  const map = document.querySelector(".location-copy .gold-button");
  const mapImg = document.querySelector(".map-image");
  const insta = document.querySelector(".instagram");
  if (map && c.mapUrl) map.href = c.mapUrl;
  if (mapImg && c.mapUrl) mapImg.href = c.mapUrl;
  if (insta && c.instagramUrl) insta.href = c.instagramUrl;

  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get("admin") === "1";
  const guest = params.get("guest");
  const count = params.get("count");
  const code = params.get("code");
  const ticketNote = document.querySelector(".ticket-note");

  if (guest && count && code) {
    set("guestName", guest);
    set("ticketCount", `${count} نفر`);
    set("ticketCode", code);
    if (ticketNote) ticketNote.hidden = true;
    document.title = `دعوت‌نامه ${guest} | کافه موستانگ`;
  }

  const adminSection = document.getElementById("admin");
  const adminLogin = document.getElementById("adminLogin");
  const adminPanel = document.getElementById("adminPanel");
  const loginForm = document.getElementById("adminLoginForm");
  const loginError = document.getElementById("adminLoginError");
  const ADMIN_PASSWORD_HASH = "0b0428384a8d75a5423af79ebfde5afd6287307e9462534803c8917edadc0cb9";
  const unlockAdmin = () => {
    if (adminLogin) adminLogin.hidden = true;
    if (adminPanel) adminPanel.hidden = false;
    document.body.classList.add("admin-mode");
    setTimeout(() => adminSection.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  if (isAdmin && adminSection) {
    adminSection.hidden = false;
    if (sessionStorage.getItem("mustangAdminUnlocked") === "1") {
      unlockAdmin();
    } else if (adminLogin) {
      adminLogin.hidden = false;
      if (adminPanel) adminPanel.hidden = true;
      setTimeout(() => adminSection.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  }

  if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      const password = document.getElementById("adminPassword").value;
      const bytes = new TextEncoder().encode(password);
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
      if (hash === ADMIN_PASSWORD_HASH) {
        sessionStorage.setItem("mustangAdminUnlocked", "1");
        if (loginError) loginError.hidden = true;
        unlockAdmin();
      } else {
        if (loginError) loginError.hidden = false;
        document.getElementById("adminPassword").value = "";
        document.getElementById("adminPassword").focus();
      }
    });
  }

  const form = document.getElementById("inviteForm");
  const linkBox = document.getElementById("generatedLinkBox");
  const linkInput = document.getElementById("generatedLink");
  const copyButton = document.getElementById("copyInviteLink");
  const copyStatus = document.getElementById("copyStatus");

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const name = document.getElementById("adminGuest").value.trim();
      const people = document.getElementById("adminCount").value;
      const bookingCode = document.getElementById("adminCode").value.trim();
      if (!name || !people || !bookingCode) return;

      const inviteUrl = new URL(window.location.href);
      inviteUrl.hash = "";
      inviteUrl.search = "";
      inviteUrl.searchParams.set("guest", name);
      inviteUrl.searchParams.set("count", people);
      inviteUrl.searchParams.set("code", bookingCode);
      linkInput.value = inviteUrl.toString();
      linkBox.hidden = false;
      copyStatus.textContent = "لینک اختصاصی آماده است؛ آن را برای مهمان ارسال کنید.";
    });
  }

  if (copyButton && linkInput) {
    copyButton.addEventListener("click", async function () {
      try {
        await navigator.clipboard.writeText(linkInput.value);
        copyStatus.textContent = "لینک کپی شد.";
      } catch (_) {
        linkInput.focus();
        linkInput.select();
        copyStatus.textContent = "مرورگر اجازه کپی خودکار نداد؛ لینک انتخاب شده، آن را کپی کنید.";
      }
    });
  }
})();
