(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const EMAIL_KEY = "bugnex_user_email";
  let localProfile = null;

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function initials(email) {
    return email.split("@")[0].slice(0, 2).toUpperCase() || "U";
  }

  function showMessage(message, success) {
    const element = $("#auth-error");
    element.textContent = message;
    element.className = "auth-message" + (success ? " success" : "");
  }

  function updateIdentity() {
    const email = localProfile ? localProfile.email : "";
    const displayName = email ? email.split("@")[0] : "Guest developer";
    document.body.classList.remove("authenticated");
    $("#auth-actions").classList.toggle("hidden", !!email);
    $("#profile-menu").classList.toggle("hidden", !email);
    $("#profile-dropdown").classList.add("hidden");
    $("#profile-menu-button").setAttribute("aria-expanded", "false");
    $("#sidebar-name").textContent = email ? displayName : "Guest developer";
    $("#sidebar-email").textContent = email ? "Local profile · this browser" : "No local profile selected";
    $("#sidebar-avatar").textContent = email ? initials(email) : "G";
    $("#sidebar-logout").classList.toggle("hidden", !email);
    $("#sidebar-signin").classList.toggle("hidden", !!email);
    $("#topbar-name").textContent = email ? displayName : "User";
    $("#topbar-avatar").textContent = email ? initials(email) : "U";
    window.dispatchEvent(new CustomEvent("bugnex-auth-change", { detail: null }));
    window.dispatchEvent(new CustomEvent("bugnex-local-profile-change", { detail: localProfile }));
  }

  function openModal() {
    $("#auth-error").textContent = "";
    $("#auth-error").classList.add("hidden");
    $("#auth-email").value = localProfile ? localProfile.email : "";
    $("#auth-modal").classList.remove("hidden");
    $("#auth-email").focus();
    if (localProfile) $("#auth-email").select();
  }

  function closeModal() {
    $("#auth-modal").classList.add("hidden");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const email = normalizeEmail($("#auth-email").value);
    if (!isValidEmail(email)) {
      showMessage("Enter a valid email address.", false);
      $("#auth-email").focus();
      return;
    }

    const submit = $("#auth-submit");
    submit.disabled = true;
    try {
      localStorage.setItem(EMAIL_KEY, email);
      localProfile = { email: email };
      $("#auth-email").value = email;
      closeModal();
      updateIdentity();
      if (window.BugNexToast) {
        window.BugNexToast("Local profile ready. History stays in this browser.");
      }
    } catch (error) {
      showMessage(error.message || "Could not save your local profile.", false);
    } finally {
      submit.disabled = false;
    }
  }

  function logout() {
    try {
      localStorage.removeItem(EMAIL_KEY);
      localProfile = null;
      updateIdentity();
      if (window.BugNexToast) {
        window.BugNexToast("Local profile cleared. Saved history remains in this browser.");
      }
    } catch (error) {
      const message = error.message || "Could not clear the local profile.";
      if (window.BugNexToast) window.BugNexToast(message, "warning");
      else console.error(message);
    }
  }

  document.querySelectorAll("[data-auth-open]").forEach(function (button) {
    button.addEventListener("click", openModal);
  });
  document.querySelectorAll("[data-auth-close]").forEach(function (element) {
    element.addEventListener("click", closeModal);
  });
  $("#auth-form").addEventListener("submit", handleSubmit);
  document.querySelectorAll("#logout-button, #sidebar-logout").forEach(function (button) {
    button.addEventListener("click", logout);
  });
  $("#profile-menu-button").addEventListener("click", function () {
    const open = $("#profile-dropdown").classList.toggle("hidden");
    $("#profile-menu-button").setAttribute("aria-expanded", String(!open));
  });

  try {
    const storedEmail = normalizeEmail(localStorage.getItem(EMAIL_KEY));
    if (storedEmail && isValidEmail(storedEmail)) {
      localProfile = { email: storedEmail };
      if (storedEmail !== localStorage.getItem(EMAIL_KEY)) {
        localStorage.setItem(EMAIL_KEY, storedEmail);
      }
    } else if (storedEmail) {
      localStorage.removeItem(EMAIL_KEY);
    }
  } catch (error) {
    showMessage(error.message || "Could not read the local profile.", false);
  }
  updateIdentity();

  window.BugnexAuth = {
    getUser: function () { return null; },
    getProfile: function () { return null; },
    getLocalProfile: function () { return localProfile ? { email: localProfile.email } : null; },
    openModal: openModal,
    logout: logout
  };
})();
